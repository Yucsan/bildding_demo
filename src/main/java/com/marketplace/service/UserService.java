package com.marketplace.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import com.marketplace.config.BudgetProperties;
import com.marketplace.dto.BidderDTO;
import com.marketplace.dto.ChangeEmailRequestDTO;
import com.marketplace.dto.ChangePasswordRequestDTO;
import com.marketplace.dto.UserDTO;
import com.marketplace.dto.UserImageDTO;
import com.marketplace.dto.request.ResponseDTO;
import com.marketplace.dto.request.ServiceOptionIncrementDTO;
import com.marketplace.dto.request.ServicePreviewDTO;
import com.marketplace.entity.BidderServiceM;
import com.marketplace.entity.BidderServicesOptions;
import com.marketplace.entity.Review;
import com.marketplace.entity.User;
import com.marketplace.entity.UserWorkplace;
import com.marketplace.entity.enums.ProjectStatus;
import com.marketplace.entity.enums.UserImageType;
import com.marketplace.entity.enums.UserRole;
import com.marketplace.exception.BusinessException;
import com.marketplace.mapper.UserMapper;
import com.marketplace.repository.BidderServiceRepository;
import com.marketplace.repository.BidderServicesOptionsRepository;
import com.marketplace.repository.ProjectRepository;
import com.marketplace.repository.ReviewRepository;
import com.marketplace.repository.UserImageRepository;
import com.marketplace.repository.UserRepository;
import com.marketplace.repository.UserWorkplaceRepository;
import com.marketplace.security.JwtTokenProvider;
import com.marketplace.util.ValidationUtil;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final UserMapper userMapper;
	private final ValidationUtil validationUtil;
	private final BidderServiceRepository bidderServiceRepository;
	private final JwtTokenProvider jwtTokenProvider;
	private final ReviewRepository reviewRepository;
	private final UserWorkplaceRepository userWorkplaceRepository;
	private final ProjectRepository projectRepository;
	private final UserImageRepository userImageRepository;
	private final UserImageService userImageService;
	private final BudgetProperties budgetProperties;
	private final BidderServicesOptionsRepository bidderServicesOptionsRepository;
	private final NotificationService notificationService;

//filtros

	public List<BidderDTO> getTopBiddersByCity(String city, int topBiddersLimit) {
		Pageable pageable = PageRequest.of(0, topBiddersLimit);
		List<User> users = userRepository.findTopBiddersByCity(city, pageable);
		return users.stream().map(this::buildBidderDTO).toList();
	}

	public Page<BidderDTO> findBiddersWithCalculatedQuote(String city, List<ServicePreviewDTO> servicios, String sortBy,
			int page, int size, BigDecimal minRating) {
		if (servicios == null || servicios.isEmpty()) {
			throw new BusinessException("Debes seleccionar al menos un servicio.");
		}

		List<Long> serviceIds = servicios.stream().map(ServicePreviewDTO::getServiceId).toList();

		List<User> posiblesBidders = userRepository
				.findBiddersByCityAndAllRequiredServices(city, serviceIds, serviceIds.size(), Pageable.unpaged())
				.getContent();
		BigDecimal commissionRate = budgetProperties.getCommissionPercentage().divide(BigDecimal.valueOf(100));

		List<BidderDTO> result = new ArrayList<>();

		for (User bidder : posiblesBidders) {
			List<BidderServiceM> serviciosOfrecidos = bidderServiceRepository
					.findByBidderIdAndServiceIdIn(bidder.getId(), serviceIds);
			if (serviciosOfrecidos.size() < serviceIds.size()) {

				continue;
			}
			Map<Long, BigDecimal> cantidades = servicios.stream().collect(Collectors.toMap(
					ServicePreviewDTO::getServiceId, s -> s.getCantidad() != null ? s.getCantidad() : BigDecimal.ZERO));
			Map<Long, List<Integer>> opcionesPorServicio = new HashMap<>();
			for (ServicePreviewDTO s : servicios) {
				List<Integer> opciones = s.getRespuestas().stream().map(ResponseDTO::getOptionId) // Integer
						.filter(Objects::nonNull).toList();
				opcionesPorServicio.put(s.getServiceId(), opciones);
			}
			BigDecimal total = BigDecimal.ZERO;

			for (BidderServiceM bs : serviciosOfrecidos) {
				Long serviceId = bs.getService().getId();
				BigDecimal cantidad = cantidades.getOrDefault(serviceId, BigDecimal.ZERO);
				BigDecimal unitPrice = bs.getPrice();
				BigDecimal subtotal = unitPrice.multiply(cantidad);

				List<Integer> optionIds = opcionesPorServicio.getOrDefault(serviceId, List.of());
				List<ServiceOptionIncrementDTO> incrementList = new ArrayList<>();
				if (!optionIds.isEmpty()) {
					List<BidderServicesOptions> incrementos = bidderServicesOptionsRepository
							.findByBidderServiceIdAndOptionIdIn(bs.getId(), optionIds);
					for (BidderServicesOptions inc : incrementos) {
						BigDecimal increment_con_cantidad = inc.getPrice().multiply(cantidad);
						subtotal = subtotal.add(increment_con_cantidad);
						incrementList.add(new ServiceOptionIncrementDTO(inc.getOption().getId(),
								inc.getOption().getText(), increment_con_cantidad));
					}
				}

				total = total.add(subtotal);

			}

			BigDecimal totalWithCommission = total.add(total.multiply(commissionRate)).setScale(2,
					RoundingMode.HALF_UP);

			BidderDTO dto = userMapper.toBidderDTO(bidder);
			dto.setPrice(totalWithCommission);
			dto.setGalleryImageUrls(bidder.getImages().stream()
					.map(img -> new UserImageDTO(img.getId(), img.getImageUrl(), img.getImageType())).toList());
			dto.setWorkplaceCities(bidder.getWorkplaces().stream().map(UserWorkplace::getCity).distinct().toList());
			dto.setWorkplaceCountry(
					bidder.getWorkplaces().stream().map(UserWorkplace::getCountry).findFirst().orElse(null));
			dto.setParentServices(bidderServiceRepository.findParentServiceNamesByBidderId(bidder.getId()));
			dto.setReviewCount((long) bidder.getReviews().size());
			dto.setAverageRating(bidder.getReviews().stream().mapToInt(Review::getRating).average().orElse(0.0));
			dto.setCompletedProjects(
					(int) projectRepository.countBySelectedBidderIdAndStatus(bidder.getId(), ProjectStatus.COMPLETED));

			result.add(dto);
		}

		// Ordenamos manualmente según sortBy
		switch (sortBy) {
		case "price_asc" -> result.sort(Comparator.comparing(BidderDTO::getPrice));
		case "price_desc" -> result.sort(Comparator.comparing(BidderDTO::getPrice).reversed());
		case "most_reviews" -> result.sort(Comparator.comparing(BidderDTO::getReviewCount).reversed());
		case "average_ranking" -> result.sort(Comparator.comparing(BidderDTO::getAverageRating).reversed());
		case "most_projects" -> result.sort(Comparator.comparing(BidderDTO::getCompletedProjects).reversed());
		default -> result.sort(Comparator.comparing(BidderDTO::getAverageRating).reversed());
		}
		if (minRating != null) {
			result = result.stream()
					.filter(b -> b.getAverageRating() != null
							&& BigDecimal.valueOf(b.getAverageRating()).compareTo(minRating) >= 0)
					.collect(Collectors.toList());
		}

		// Paginación final manual
		Pageable pageable = PageRequest.of(page, size);
		int start = Math.min((int) pageable.getOffset(), result.size());
		int end = Math.min(start + pageable.getPageSize(), result.size());
		List<BidderDTO> pagedList = result.subList(start, end);

		return new PageImpl<>(pagedList, pageable, result.size());
	}

	private BidderDTO buildBidderDTO(User user) {
		BidderDTO dto = userMapper.toBidderDTO(user);
		Long id = user.getId();

		// Reseñas
		Double avgRating = reviewRepository.calculateAverageRating(id);
		dto.setAverageRating(avgRating != null ? avgRating : 0.0);
		dto.setReviewCount(reviewRepository.countReviewsByBidder(id));

		// Proyectos
		int completed = projectRepository.countCompletedProjects(id);
		int total = projectRepository.countTotalProjects(id);
		dto.setCompletedProjects(completed);
		dto.setCompletionRate(total == 0 ? 0 : completed * 100 / total);

		// Workplace Cities
		List<UserWorkplace> workplaces = userWorkplaceRepository.findByUserId(id);
		dto.setWorkplaceCities(workplaces.stream().map(UserWorkplace::getCity).distinct().collect(Collectors.toList()));

		if (!workplaces.isEmpty()) {
			dto.setWorkplaceCountry(workplaces.get(0).getCountry());
		}

		// Parent Services
		List<String> parentServiceNames = bidderServiceRepository.findParentServiceNamesByBidderId(id);
		dto.setParentServices(parentServiceNames);

		// Profile Image
		dto.setProfileImageUrl(userImageRepository.findProfileImageUrlByUserId(id).orElse(null));

		return dto;
	}

	// Obtener todos los usuarios
	public List<UserDTO> getUsers() {
		return userRepository.findAll().stream().map(userMapper::toDTO).collect(Collectors.toList());
	}

	// Buscar usuario/bidder por id
	public UserDTO getUserById(Long id) {
		User user = userRepository.findById(id).orElseThrow(() -> new BusinessException("Usuario no encontrado"));

		if (user.getRole() == UserRole.BIDDER) {
			BidderDTO bidderDto = userMapper.toBidderDTO(user);
			Double avgRating = reviewRepository.calculateAverageRating(user.getId());
			Long count = (long) reviewRepository.findByBidderId(user.getId()).size();
			String profileUrl = userImageRepository.findProfileImageUrlByUserId(id).orElse(null);
			bidderDto.setProfileImageUrl(profileUrl);

			bidderDto.setGalleryImageUrls(userImageRepository.findAllByUserAndImageType(user, UserImageType.WORK)
					.stream().map(img -> new UserImageDTO(img.getId(), img.getImageUrl(), img.getImageType()))
					.collect(Collectors.toList()));

			bidderDto.setAverageRating(avgRating != null ? avgRating : 0.0);
			bidderDto.setReviewCount(count);

			return bidderDto;
		} else {
			return userMapper.toDTO(user);
		}
	}

	// Obtener rol de usuario
	public UserRole getRoleByEmail(String email) {
		return userRepository.findByEmail(email).orElseThrow(() -> new BusinessException("Usuario no encontrado"))
				.getRole();
	}

	// Buscar usuario por email
	public UserDTO getUserByEmail(String email) {
		User user = userRepository.findByEmail(email).orElseThrow(() -> new BusinessException("Usuario no encontrado"));

		return userMapper.toDTO(user);
	}

	// Buscar bidder por email
	public BidderDTO getBidderByEmail(String email) {
		User user = userRepository.findByEmail(email).orElseThrow(() -> new BusinessException("Usuario no encontrado"));

		BidderDTO bidderDto = userMapper.toBidderDTO(user);
		Double avgRating = reviewRepository.calculateAverageRating(user.getId());
		Long count = (long) reviewRepository.findByBidderId(user.getId()).size();

		bidderDto.setAverageRating(avgRating != null ? avgRating : 0.0);
		bidderDto.setReviewCount(count);
		return bidderDto;
	}

	// Mostrar clientes
	public List<UserDTO> getUserClients() {
		List<User> users = userRepository.findAll().stream().filter(user -> user.getRole() == UserRole.CLIENT)
				.collect(Collectors.toList());

		if (users.isEmpty()) {
			throw new BusinessException("La lista de clientes está vacía");
		}

		return users.stream().map(userMapper::toDTO).collect(Collectors.toList());
	}

	// Mostrar Bidders
	public List<BidderDTO> getUserBidders() {
		List<User> users = userRepository.findAll().stream().filter(user -> user.getRole() == UserRole.BIDDER)
				.collect(Collectors.toList());

		if (users.isEmpty()) {
			throw new BusinessException("La lista de bidders está vacía");
		}

		return users.stream().map(user -> {
			BidderDTO dto = userMapper.toBidderDTO(user);
			Double avgRating = reviewRepository.calculateAverageRating(user.getId());
			Long count = (long) reviewRepository.findByBidderId(user.getId()).size();

			dto.setAverageRating(avgRating != null ? avgRating : 0.0);
			dto.setReviewCount(count);
			return dto;
		}).collect(Collectors.toList());
	}

	// Verificar usuario
	public void verifyUser(Long userId) {
		User user = userRepository.findById(userId).orElseThrow(() -> new BusinessException("Usuario no encontrado"));
		user.setVerified(true);
		userRepository.save(user);
	}

	// POST
	// Registrar usuario
	public Map<String, Object> registerUser(UserDTO userDTO) {
		List<String> errors = new ArrayList<>();

		/* ───── E-mail (único SOLO por role) ───── */
		if (userRepository.existsByEmailAndRole(userDTO.getEmail(), userDTO.getRole())) {
			errors.add("El email ya está registrado para el tipo de cuenta seleccionada");
		}
		if (!validationUtil.isValidEmail(userDTO.getEmail())) {
			errors.add("El email no tiene un formato válido");
		}

		// ─── Teléfono ────
		if (!validationUtil.isValidPhone(userDTO.getPhoneNumber())) {
			errors.add("El teléfono debe tener 9 dígitos");
		}

		// ─── Contraseña ────
		if (!validationUtil.isValidPassword(userDTO.getPassword())) {
			errors.add("La contraseña debe tener al menos 8 caracteres, "
					+ "incluir mayúsculas, minúsculas, números y un carácter especial");
		}

		// ─── NIF ────
		boolean esParticular = "autonomo".equalsIgnoreCase(userDTO.getTipoPersona());
		String doc = userDTO.getNif().toUpperCase(); // aquí entra DNI o CIF

		if (!validationUtil.isValidDocumento(doc, esParticular)) {
			errors.add(esParticular ? "El DNI no es válido" : "El CIF/NIF no es válido");
		}
		if (userRepository.existsByNifAndRole(doc, userDTO.getRole())) {
			errors.add(esParticular ? "El DNI ya existe" : "El CIF ya existe");
		}

		if (!errors.isEmpty()) {
			throw new BusinessException(errors);
		}

		// Guardar usuario
		User user = userMapper.toEntity(userDTO);
		user.setPassword(passwordEncoder.encode(user.getPassword()));
		user.setVerified(false);
		user.setCreatedAt(LocalDateTime.now());

		User savedUser = userRepository.save(user);

		// Generar token
		String token = jwtTokenProvider.generateToken(savedUser);

		// Crear respuesta
		Map<String, Object> response = new HashMap<>();
		if (savedUser.getRole() == UserRole.BIDDER) {
			response.put("user", userMapper.toBidderDTO(savedUser));
		} else {
			response.put("user", userMapper.toDTO(savedUser));
		}
		response.put("token", token);

		notificationService.createWelcome(savedUser);

		return response;
	}

	// PUT
	// Actualizar datos usuario
	// Para clientes (o usuarios base sin campos de bidder)
	public UserDTO updateUser(Long id, UserDTO updatedUser) {
		User user = userRepository.findById(id).orElseThrow(() -> new BusinessException("Usuario no encontrado"));
		boolean esParticular = "particular".equalsIgnoreCase(updatedUser.getTipoPersona());
		String doc = updatedUser.getNif();
		List<String> errors = new ArrayList<>();

		// Solo actualiza los campos que vienen con valor
		if (StringUtils.hasText(updatedUser.getUsername())) {
			user.setUsername(updatedUser.getUsername());
		}

		if (StringUtils.hasText(updatedUser.getName())) {
			user.setName(updatedUser.getName());
		}

		if (StringUtils.hasText(updatedUser.getSurname())) {
			user.setSurname(updatedUser.getSurname());
		}

		if (StringUtils.hasText(updatedUser.getPhoneNumber())) {
			if (!validationUtil.isValidPhone(updatedUser.getPhoneNumber())) {
				errors.add("El teléfono debe tener 9 dígitos");
			}
			user.setPhoneNumber(updatedUser.getPhoneNumber());
		}

		if (StringUtils.hasText(updatedUser.getAddress())) {
			user.setAddress(updatedUser.getAddress());
		}

		if (StringUtils.hasText(updatedUser.getPostalCode())) {
			user.setPostalCode(updatedUser.getPostalCode());
		}

		if (StringUtils.hasText(updatedUser.getLocation())) {
			user.setLocation(updatedUser.getLocation());
		}

		if (StringUtils.hasText(updatedUser.getCity())) {
			user.setCity(updatedUser.getCity());
		}

		if (StringUtils.hasText(updatedUser.getCountry())) {
			user.setCountry(updatedUser.getCountry());
		}

		if (StringUtils.hasText(doc)) {
			doc = doc.toUpperCase();

			if (!validationUtil.isValidDocumento(doc, esParticular)) {
				throw new BusinessException(esParticular ? "El DNI no es válido" : "El CIF/NIF no es válido");
			}

			if (userRepository.existsByNif(doc)) {
				throw new BusinessException(esParticular ? "El DNI ya existe" : "El CIF ya existe");
			}

			user.setNif(doc);
		}

		if (StringUtils.hasText(updatedUser.getCompanyName())) {
			user.setCompanyName(updatedUser.getCompanyName());
		}

		if (!errors.isEmpty()) {
			throw new BusinessException(errors);
		}

		User updated = userRepository.save(user);
		return userMapper.toDTO(updated);
	}

	// Actualizar un bidder
	// Para profesionales
	public BidderDTO updateBidder(Long id, BidderDTO updatedBidder) {
		User user = userRepository.findById(id).orElseThrow(() -> new BusinessException("Usuario no encontrado"));
		boolean esParticular = "particular".equalsIgnoreCase(updatedBidder.getTipoPersona());
		String doc = updatedBidder.getNif();

		if (user.getRole() != UserRole.BIDDER) {
			throw new BusinessException("El usuario no es un profesional (BIDDER)");
		}

		// Actualizar campos comunes
		if (StringUtils.hasText(updatedBidder.getUsername())) {
			user.setUsername(updatedBidder.getUsername());
		}

		if (StringUtils.hasText(updatedBidder.getName())) {
			user.setName(updatedBidder.getName());
		}

		if (StringUtils.hasText(updatedBidder.getSurname())) {
			user.setSurname(updatedBidder.getSurname());
		}

		if (StringUtils.hasText(updatedBidder.getPhoneNumber())) {
			if (!validationUtil.isValidPhone(updatedBidder.getPhoneNumber())) {
				throw new BusinessException("El teléfono debe tener 9 dígitos");
			}
			user.setPhoneNumber(updatedBidder.getPhoneNumber());
		}

		if (StringUtils.hasText(updatedBidder.getAddress())) {
			user.setAddress(updatedBidder.getAddress());
		}

		if (StringUtils.hasText(updatedBidder.getPostalCode())) {
			user.setPostalCode(updatedBidder.getPostalCode());
		}

		if (StringUtils.hasText(updatedBidder.getCity())) {
			user.setCity(updatedBidder.getCity());
		}

		if (StringUtils.hasText(updatedBidder.getCountry())) {
			user.setCountry(updatedBidder.getCountry());
		}

		if (StringUtils.hasText(doc)) {
			doc = doc.toUpperCase();

			if (!validationUtil.isValidDocumento(doc, esParticular)) {
				throw new BusinessException(esParticular ? "El DNI no es válido" : "El CIF/NIF no es válido");
			}

			if (userRepository.existsByNif(doc)) {
				throw new BusinessException(esParticular ? "El DNI ya existe" : "El CIF ya existe");
			}

			user.setNif(doc);
		}

		if (StringUtils.hasText(updatedBidder.getCompanyName())) {
			user.setCompanyName(updatedBidder.getCompanyName());
		}
		// Actualizar campos de Bidder
		if (StringUtils.hasText(updatedBidder.getDescription())) {
			user.setDescription(updatedBidder.getDescription());
		}

		if (updatedBidder.getExperienceYears() != null) {
			user.setExperienceYears(updatedBidder.getExperienceYears());
		}

		User updated = userRepository.save(user);
		return userMapper.toBidderDTO(updated);
	}

	@Transactional
	public void changePasswordById(Long userId, ChangePasswordRequestDTO req) {
		if (!req.getNewPassword().equals(req.getConfirmPassword())) {
			throw new IllegalArgumentException("Las contraseñas nuevas no coinciden");
		}

		User user = userRepository.findById(userId)
				.orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

		if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPassword())) {
			throw new IllegalArgumentException("Contraseña actual incorrecta");
		}

		user.setPassword(passwordEncoder.encode(req.getNewPassword()));
		userRepository.save(user);
	}

	@Transactional
	public void changeEmailById(Long userId, ChangeEmailRequestDTO req) {
		if (!req.getNewEmail().equals(req.getConfirmEmail())) {
			throw new IllegalArgumentException("Los e-mails nuevos no coinciden");
		}

		User user = userRepository.findById(userId)
				.orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado"));

		if (!passwordEncoder.matches(req.getCurrentPassword(), user.getPassword())) {
			throw new IllegalArgumentException("Contraseña actual incorrecta");
		}

		if (userRepository.existsByEmailAndRole(req.getNewEmail(), user.getRole())) {
			throw new IllegalArgumentException(String.format("El e-mail %s ya está en uso por otro %s",
					req.getNewEmail(), user.getRole().name().toLowerCase()));
		}

		user.setEmail(req.getNewEmail());
		user.setUsername(req.getNewEmail());

		userRepository.save(user);
	}

	// DELETE
	// Borrar usuario
	public void deleteUser(Long userId) {
		if (!userRepository.existsById(userId)) {
			throw new BusinessException("Usuario no encontrado");
		}
		userRepository.deleteById(userId);
	}
}