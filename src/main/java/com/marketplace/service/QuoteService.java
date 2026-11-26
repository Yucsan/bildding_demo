package com.marketplace.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.marketplace.config.BudgetProperties;
import com.marketplace.dto.BidderQuoteDTO;
import com.marketplace.dto.QuotePreviewResponse;
import com.marketplace.dto.ServiceQuoteDTO;
import com.marketplace.dto.ServiceSummaryDTO;
import com.marketplace.dto.request.QuotePreviewDTO;
import com.marketplace.dto.request.ResponseDTO;
import com.marketplace.dto.request.SelectBidderRequest;
import com.marketplace.dto.request.ServiceOptionIncrementDTO;
import com.marketplace.dto.request.ServicePreviewDTO;
import com.marketplace.entity.BidderServiceM;
import com.marketplace.entity.BidderServicesOptions;
import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectService;
import com.marketplace.entity.ProjectServicesOptions;
import com.marketplace.entity.ServiceM;
import com.marketplace.entity.User;
import com.marketplace.entity.enums.ProjectStatus;
import com.marketplace.exception.BusinessException;
import com.marketplace.repository.BidderServiceRepository;
import com.marketplace.repository.BidderServicesOptionsRepository;
import com.marketplace.repository.ProjectRepository;
import com.marketplace.repository.ProjectServiceRepository;
import com.marketplace.repository.ProjectServicesOptionsRepository;
import com.marketplace.repository.ServiceRepository;
import com.marketplace.repository.UserRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class QuoteService {

	private final UserRepository userRepository;
	private final BidderServiceRepository bidderServiceRepository;
	private final BidderServicesOptionsRepository bidderServicesOptionsRepository;
	private final ProjectRepository projectRepository;
	private final ProjectServiceRepository projectServiceRepository;
	private final ProjectServicesOptionsRepository projectServicesOptionsRepository;
	private final ServiceRepository serviceRepository;
	private final BudgetProperties budgetProperties;

	// Cuotas de servicios para el precio en desgloce pagos proyectos
	public BigDecimal getCommissionPercentage() {
		return budgetProperties.getCommissionPercentage();
	}

	/** Devuelve las ofertas y el ID del proyecto borrador */
	@Transactional
	public QuotePreviewResponse previewAndSave(QuotePreviewDTO req) {
		log.info("📦 Recibido userId: {}", req.getUserId());
		if (req.getUserId() == null) {
			throw new BusinessException("El ID del usuario es obligatorio.");
		}

		// 1) -------------- Guardar borrador -----------------
		User client = userRepository.findById(req.getUserId())
				.orElseThrow(() -> new BusinessException("Usuario no encontrado"));
		if (projectRepository.existsByClientIdAndTitleIgnoreCase(client.getId(), req.getTitle())) {
			throw new BusinessException("Ya existe un proyecto con ese título para este cliente.");
		}

		Project project = new Project();
		int currentYear = LocalDate.now().getYear();
		String prefix = currentYear + "253";

		long count = projectRepository.countByYear(currentYear);
		long incremental = count + 1;

		long manualId = Long.parseLong(prefix + incremental);
		project.setId(manualId);
		project.setClient(client);
		project.setTitle(req.getTitle());
		project.setCity(req.getCity());
		project.setCountry(req.getCountry());
		project.setStatus(ProjectStatus.DRAFT);
		project.setLastDateStatusChange(LocalDateTime.now());
		projectRepository.save(project);
		// guardar cada servicio seleccionado
		req.getServices().forEach(s -> {
			ServiceM service = serviceRepository.findById(s.getServiceId())
					.orElseThrow(() -> new BusinessException("Servicio no encontrado con ID: " + s.getServiceId()));

			ProjectService ps = new ProjectService();
			ps.setProject(project);
			ps.setService(service);
			ps.setMeasurement(s.getCantidad());
			ps.setDescription(service.getName());
			projectServiceRepository.save(ps);
			if (s.getRespuestas() != null) {
				for (ResponseDTO respuesta : s.getRespuestas()) {
					Integer optionId = respuesta.getOptionId();
					if (optionId == null)
						continue;

					ProjectServicesOptions pso = new ProjectServicesOptions();
					pso.setProject(project);
					pso.setOptionId(optionId);
					pso.setMeasurement(s.getCantidad());
					projectServicesOptionsRepository.save(pso);
				}
			}
		});

		// 2) -------------- Calcular presupuestos ------------
		List<BidderQuoteDTO> quotes = calculateQuotesPreview(req);

		// 3) -------------- Devolver respuesta ----------------
		return new QuotePreviewResponse(project.getId(), quotes);
	}

	@Transactional
	public QuotePreviewResponse updateDraft(QuotePreviewDTO req) {
		if (req.getProjectId() == null) {
			throw new BusinessException("projectId es obligatorio para actualizar borrador");
		}

		Project project = projectRepository.findById(req.getProjectId())
				.orElseThrow(() -> new BusinessException("Proyecto no encontrado"));
		// 1) Actualiza campos básicos
		project.setTitle(req.getTitle());
		project.setCity(req.getCity());
		project.setCountry(req.getCountry());
		projectRepository.save(project);

		// 2) Borra todos los servicios y opciones anteriores
		projectServiceRepository.deleteByProject(project);
		projectServiceRepository.flush();
		projectServicesOptionsRepository.deleteByProject(project);
		projectServicesOptionsRepository.flush();

		// 3) Inserta los nuevos servicios y sus opciones
		for (ServicePreviewDTO s : req.getServices()) {
			ServiceM service = serviceRepository.findById(s.getServiceId())
					.orElseThrow(() -> new BusinessException("Servicio no encontrado ID: " + s.getServiceId()));

			ProjectService ps = new ProjectService();
			ps.setProject(project);
			ps.setService(service);
			ps.setMeasurement(s.getCantidad());
			ps.setDescription(service.getName());
			project.setLastDateStatusChange(LocalDateTime.now());
			projectServiceRepository.save(ps);

			if (s.getRespuestas() != null) {
				for (ResponseDTO respuesta : s.getRespuestas()) {
					Integer optionId = respuesta.getOptionId();
					if (optionId == null)
						continue;

					ProjectServicesOptions pso = new ProjectServicesOptions();
					pso.setProject(project);
					pso.setOptionId(optionId);
					pso.setMeasurement(s.getCantidad());
					projectServicesOptionsRepository.save(pso);
				}
			}
		}

		// 4) Recalcula los presupuestos
		List<BidderQuoteDTO> quotes = calculateQuotesPreview(req);
		return new QuotePreviewResponse(project.getId(), quotes);
	}

	public List<BidderQuoteDTO> calculateQuotesPreview(QuotePreviewDTO request) {

		String city = request.getCity();
		String country = request.getCountry();
		List<ServicePreviewDTO> servicios = request.getServices();

		if (servicios == null || servicios.isEmpty()) {
			throw new BusinessException("Debes seleccionar al menos un servicio.");
		}

		List<Long> serviceIds = servicios.stream().map(ServicePreviewDTO::getServiceId).toList();

		List<User> posiblesBidders = userRepository.findBiddersByCityAndCountryIgnoreCase(city, country);

		List<BidderQuoteDTO> result = new ArrayList<>();
		BigDecimal commissionRate = budgetProperties.getCommissionPercentage().divide(BigDecimal.valueOf(100));
		for (User bidder : posiblesBidders) {
			List<BidderServiceM> serviciosOfrecidos = bidderServiceRepository
					.findByBidderIdAndServiceIdIn(bidder.getId(), serviceIds);

			if (serviciosOfrecidos.size() < serviceIds.size()) {

				System.out.println("⛔ BIDDER EXCLUIDO: " + bidder.getName() + " (ID: " + bidder.getId() + ")");
				System.out.println("➡️ Servicios requeridos: " + serviceIds);
				System.out.println("✅ Servicios que ofrece: "
						+ serviciosOfrecidos.stream().map(s -> s.getService().getId()).toList());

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
			List<ServiceQuoteDTO> breakdown = new ArrayList<>();

			for (BidderServiceM bs : serviciosOfrecidos) {
				Long serviceId = bs.getService().getId();
				BigDecimal cantidad = cantidades.getOrDefault(serviceId, BigDecimal.ZERO);
				BigDecimal unitPrice = bs.getPrice();
				BigDecimal subtotal = unitPrice.multiply(cantidad); // solo precio base

				List<Integer> optionIds = opcionesPorServicio.getOrDefault(serviceId, List.of());
				List<ServiceOptionIncrementDTO> incrementList = new ArrayList<>();
				if (!optionIds.isEmpty()) {
					List<BidderServicesOptions> incrementos = bidderServicesOptionsRepository
							.findByBidderServiceIdAndOptionIdIn(bs.getId(), optionIds);

					for (BidderServicesOptions inc : incrementos) {
						subtotal = subtotal.add(inc.getPrice());
						incrementList.add(new ServiceOptionIncrementDTO(inc.getOption().getId(),
								inc.getOption().getText(), inc.getPrice()));
					}
				}

				total = total.add(subtotal);

				breakdown.add(new ServiceQuoteDTO(serviceId, bs.getService().getName(), unitPrice, cantidad,
						bs.getService().getMeasurement_unit(), subtotal, incrementList));

			}
			BigDecimal totalWithCommission = total.add(total.multiply(commissionRate)).setScale(2,
					RoundingMode.HALF_UP);
			// IDs seleccionados por el usuario
			List<Long> selectedIds = servicios.stream().map(ServicePreviewDTO::getServiceId).toList();

			// Todos los servicios que ofrece el bidder
			List<BidderServiceM> allBidderServices = bidderServiceRepository.findByBidderId(bidder.getId());

			List<ServiceSummaryDTO> otherServices = allBidderServices.stream().map(BidderServiceM::getService)
					.filter(s -> !selectedIds.contains(s.getId()))
					.map(s -> new ServiceSummaryDTO(s.getId(), s.getName())).toList();
			result.add(new BidderQuoteDTO(bidder.getId(), bidder.getName(), totalWithCommission, breakdown,
					otherServices));

		}

		if (result.isEmpty()) {
			return List.of();
		}

		return result;
	}

	@Transactional
	public void selectBidderForProject(Long projectId, SelectBidderRequest dto) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new BusinessException("Proyecto no encontrado"));

		User bidder = userRepository.findById(dto.getBidderId())
				.orElseThrow(() -> new BusinessException("Profesional no encontrado"));

		project.setSelectedBidder(bidder);
		project.setTotalPrice(dto.getPrice());
		projectRepository.save(project);
	}

}
