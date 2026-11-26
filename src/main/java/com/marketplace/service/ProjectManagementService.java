package com.marketplace.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.marketplace.config.BudgetProperties;
import com.marketplace.dto.BidderQuoteDTO;
import com.marketplace.dto.BidderRequestInfoDTO;
import com.marketplace.dto.ClientResponseInfoDTO;
import com.marketplace.dto.ClientSummaryDTO;
import com.marketplace.dto.ProjectClientGroupDTO;
import com.marketplace.dto.ProjectDTO;
import com.marketplace.dto.ProjectServiceDTO;
import com.marketplace.dto.ProjectServiceOptionInputDTO;
import com.marketplace.dto.UserDTO;
import com.marketplace.dto.request.ProjectTitleDTO;
import com.marketplace.dto.request.QuotePreviewDTO;
import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectService;
import com.marketplace.entity.ProjectServicesOptions;
import com.marketplace.entity.User;
import com.marketplace.entity.enums.ProjectStatus;
import com.marketplace.exception.BusinessException;
import com.marketplace.mapper.ProjectMapper;
import com.marketplace.mapper.ProjectServiceMapper;
import com.marketplace.mapper.ProjectToQuotePreviewMapper;
import com.marketplace.repository.ProjectRepository;
import com.marketplace.repository.ProjectServiceRepository;
import com.marketplace.repository.ProjectServicesOptionsRepository;
import com.marketplace.repository.ServiceRepository;
import com.marketplace.repository.UserRepository;

import jakarta.persistence.EntityNotFoundException;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class ProjectManagementService {
	private final UserService userService;
	private final ProjectRepository projectRepository;
	private final ProjectServiceRepository projectServiceRepository;
	private final ProjectServicesOptionsRepository projectServicesOptionsRepository;
	private final ProjectServiceMapper projectServiceMapper;
	private final UserRepository userRepository;
	private final ProjectMapper projectMapper;
	private final ServiceRepository serviceRepository;
	private final ProjectToQuotePreviewMapper projectToQuotePreviewMapper;
	private final QuoteService quoteService;
	private final NotificationService notificationService;
	private final BudgetProperties budgetProperties;
	private final PaymentService paymentService;

	public void applyTaxToProject(Long projectId, double ivaTaxes) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new RuntimeException("Proyecto no encontrado"));

		if (project.getTotalPrice() == null) {
			throw new IllegalStateException("totalPrice es null");
		}

		BigDecimal totalPriceWithTaxes = project.getTotalPrice().multiply(BigDecimal.valueOf(1 + ivaTaxes)).setScale(2,
				RoundingMode.HALF_UP);

		project.setTotalPriceWithTaxes(totalPriceWithTaxes);

		projectRepository.save(project);
	}

	public List<ProjectDTO> getServices() {
		return projectRepository.findAll().stream().map(projectMapper::toDTO).collect(Collectors.toList());
	}

	public List<String> getProjectTitlesForClient(Long clientId) {
		return projectRepository.findTitlesByClientId(clientId);
	}

	// Servicio: Crear Proyecto
	public ProjectDTO createProject(ProjectDTO projectDTO) {
		// 1. Convertir DTO en entidad (sin users asignados todavía)
		Project project = projectMapper.toEntity(projectDTO);
		project.setCreatedAt(LocalDateTime.now());
		project.setStatus(ProjectStatus.DRAFT);

		// 2. Asociar cliente desde la base de datos (evita TransientObjectException)
		User client = userRepository.getReferenceById(projectDTO.getClientId());
		project.setClient(client);

		// 3. Asociar bidder si se especificó
		if (projectDTO.getSelectedBidderId() != null) {
			User bidder = userRepository.getReferenceById(projectDTO.getSelectedBidderId());
			project.setSelectedBidder(bidder);
		}

		// 4. Guardar el proyecto
		int currentYear = LocalDate.now().getYear();
		String prefix = currentYear + "253";

		long count = projectRepository.countByYear(currentYear);
		long incremental = count + 1;

		long manualId = Long.parseLong(prefix + incremental);

		project.setId(manualId);

		Project savedProject = projectRepository.save(project);

		// 5. Guardar los servicios asociados al proyecto
		if (projectDTO.getServices() != null && !projectDTO.getServices().isEmpty()) {
			List<com.marketplace.entity.ProjectService> serviceEntities = projectDTO.getServices().stream().map(dto -> {
				com.marketplace.entity.ProjectService entity = projectServiceMapper.toEntity(dto);
				entity.setProject(savedProject); // vincular proyecto
				return entity;
			}).collect(Collectors.toList());

			projectServiceRepository.saveAll(serviceEntities);
		}

		// 5.1 Guardar las opciones configuradas por cada servicio
		if (projectDTO.getServices() != null) {
			List<ProjectServicesOptions> allOptions = new ArrayList<>();

			for (ProjectServiceDTO ps : projectDTO.getServices()) {
				if (ps.getOptions() != null) {
					for (ProjectServiceOptionInputDTO optionDTO : ps.getOptions()) {
						ProjectServicesOptions option = new ProjectServicesOptions();
						option.setProject(savedProject);
						option.setOptionId(optionDTO.getOptionId());
						option.setMeasurement(
								optionDTO.getMeasurement() != null ? optionDTO.getMeasurement() : BigDecimal.ONE);
						allOptions.add(option);
					}
				}
			}

			projectServicesOptionsRepository.saveAll(allOptions);
		}

		// 6. Preparar la respuesta final
		ProjectDTO response = projectMapper.toDTO(savedProject);
		return response;
	}

	public ProjectDTO cloneProject(Long originalProjectId) {
		// 1. Obtener el proyecto original
		ProjectDTO original = getProject(originalProjectId);

		// 2. Clonar servicios asociados
		List<ProjectServiceDTO> clonedServices = new ArrayList<>();
		if (original.getServices() != null) {
			for (ProjectServiceDTO originalService : original.getServices()) {
				ProjectServiceDTO cloned = new ProjectServiceDTO();
				cloned.setServiceId(originalService.getServiceId()); // Referencia al ServiceM
				cloned.setMeasurement(originalService.getMeasurement());
				cloned.setDescription(originalService.getDescription());

				// Clonar opciones (si existen)
				if (originalService.getOptions() != null) {
					List<ProjectServiceOptionInputDTO> clonedOptions = originalService.getOptions().stream()
							.map(option -> {
								ProjectServiceOptionInputDTO newOption = new ProjectServiceOptionInputDTO();
								newOption.setOptionId(option.getOptionId());
								newOption.setMeasurement(option.getMeasurement());
								return newOption;
							}).collect(Collectors.toList());
					cloned.setOptions(clonedOptions);
				}

				clonedServices.add(cloned);
			}
		}

		// 3. Crear nuevo DTO de proyecto
		ProjectDTO clone = new ProjectDTO();
		clone.setTitle(original.getTitle() + " (Copia)");
		clone.setClientId(original.getClientId());
		clone.setServices(clonedServices);
		clone.setStatus(ProjectStatus.DRAFT);
		clone.setStartDate(LocalDate.now());
		clone.setLastDateStatusChange(LocalDateTime.now());
		clone.setSelectedBidderId(null);
		clone.setDescription(original.getDescription()); // opcional si lo usás

		// 4. Crear nuevo proyecto en base de datos
		return createProject(clone);
	}

	public void applyTaxToProject(Project project, double ivaRate) {
		if (project.getTotalPrice() == null) {
			throw new IllegalStateException("totalPrice is null");
		}

		BigDecimal iva = BigDecimal.valueOf(ivaRate);
		BigDecimal base = project.getTotalPrice();

		BigDecimal totalWithIva = base.multiply(BigDecimal.ONE.add(iva)).setScale(2, RoundingMode.HALF_UP);

		project.setTotalPriceWithTaxes(totalWithIva);
	}

	@Transactional
	public ProjectDTO confirmReservation(Long projectId, ProjectDTO projectDTO) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Proyecto no encontrado con id: " + projectId));

		if (project.getStatus() != ProjectStatus.DRAFT && project.getStatus() != ProjectStatus.PENDING_BIDDER) {
			throw new IllegalStateException(
					"Solo se puede confirmar reserva de proyectos en estado DRAFT o PENDING_BIDDER");
		}

		if (projectDTO.getStartDate() != null && projectDTO.getStartDate().isBefore(LocalDate.now())) {
			throw new BusinessException("invalid_start_date");
		}

		project.setAddress(projectDTO.getAddress());
		project.setPostalCode(projectDTO.getPostalCode());
		project.setLocation(projectDTO.getLocation());
		project.setCity(projectDTO.getCity());
		project.setCountry(projectDTO.getCountry());
		project.setDescription(projectDTO.getDescription());
		project.setLastDateStatusChange(LocalDateTime.now());
		project.setTaxClient(projectDTO.getTaxClient());

		if (projectDTO.getStartDate() != null) {
			project.setStartDate(projectDTO.getStartDate());
		}

		if (project.getStatus() == ProjectStatus.DRAFT) {
			changeState(projectId, ProjectStatus.PENDING_BIDDER, ProjectStatus.DRAFT);
		}

		Project saved = projectRepository.findById(projectId).get();
		return projectMapper.toDTO(saved);
	}

	@Transactional
	public ProjectDTO updateBidderResponse(Long projectId, ProjectDTO dto) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Proyecto no encontrado con id: " + projectId));

		if (dto.getStatus() != null) {
			changeState(projectId, dto.getStatus(), project.getStatus());
		}

		// Si el estado nuevo es PENDING_PAYMENT, creamos el primer pago (reserva)
		if ("PENDING_PAYMENT".equals(dto.getStatus())) {
			paymentService.createReservationInit(projectId);
		}

		// persistimos en notification
		if (dto.getIncrementPrice() != null || (dto.getIncrementText() != null && !dto.getIncrementText().isBlank())) {
			notificationService.createIncrementPriceResponse(project, dto.getIncrementText());
			project.setIncrementPrice(dto.getIncrementPrice());
			project.setIncrementText(dto.getIncrementText());
		}

		if (dto.getBidderStartDate() != null) {
			project.setBidderStartDate(dto.getBidderStartDate());
		}

		if (dto.getWorkDuration() != null && dto.getWorkDuration() > 0) {
			project.setWorkDuration(dto.getWorkDuration());
		}

		project.setLastDateStatusChange(LocalDateTime.now());

		Project saved = projectRepository.save(project);
		return projectMapper.toDTO(saved);
	}

	@Transactional
	public void handleClientResponseInfo(Long projectId, ClientResponseInfoDTO dto) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Proyecto no encontrado con id: " + projectId));

		// Crear notificación para el bidder
		if (dto.getMessage() != null && !dto.getMessage().isBlank()) {
			notificationService.createBidderReceiveInfo(project);
		}

		project.setStatus(ProjectStatus.PENDING_BIDDER);
		project.setLastDateStatusChange(LocalDateTime.now());

		projectRepository.save(project);
	}

	@Transactional
	public void handleBidderRequestInfo(Long projectId, BidderRequestInfoDTO dto) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Proyecto no encontrado con id: " + projectId));

		if (dto.getMessage() != null && !dto.getMessage().isBlank()) {
			notificationService.createBidderRequestInfo(project, dto.getMessage());
		}

		// Cambiar estado si aplica
		changeState(projectId, ProjectStatus.PENDING_CLIENT, project.getStatus());

		projectRepository.save(project);
	}

	// actualiza y agrega elementos pero no borra si es que el id del servicio no
	// existe en la base de datos
	@Transactional
	public ProjectDTO updateProject(Long projectId, ProjectDTO projectDTO) {
		// 1. Buscar el proyecto existente
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Proyecto no encontrado con id: " + projectId));

		// 2. Actualizar campos simples
		project.setTitle(projectDTO.getTitle());
		project.setAddress(projectDTO.getAddress());
		project.setPostalCode(projectDTO.getPostalCode());
		project.setLocation(projectDTO.getLocation());
		project.setCity(projectDTO.getCity());
		project.setCountry(projectDTO.getCountry());
		project.setDescription(projectDTO.getDescription());
		project.setSelectedBidder(projectDTO.getSelectedBidderId() != null
				? userRepository.getReferenceById(projectDTO.getSelectedBidderId())
				: null);

		// 3. Obtener servicios actuales del proyecto
		List<ProjectService> existingServices = projectServiceRepository.findByProjectId(projectId);
		Map<Long, ProjectService> existingById = existingServices.stream().filter(s -> s.getId() != null)
				.collect(Collectors.toMap(ProjectService::getId, s -> s));

		// 3.1 Mapa auxiliar por serviceId para detectar duplicados
		Map<Long, ProjectService> existingByServiceId = existingServices.stream()
				.collect(Collectors.toMap(s -> s.getService().getId(), s -> s, (a, b) -> a)); // evitar colisiones

		List<ProjectService> updatedList = new ArrayList<>();
		Set<Long> seenServiceIds = new HashSet<>();

		// 4. Procesar servicios del DTO
		for (ProjectServiceDTO dto : projectDTO.getServices()) {
			if (dto.getServiceId() == null) {
				continue;
			}

			// 4.1 Evitar repetir mismo servicio en el mismo JSON
			if (!seenServiceIds.add(dto.getServiceId())) {
				log.warn("⚠️ Duplicado ignorado en JSON para serviceId {}", dto.getServiceId());
				continue;
			}

			ProjectService service;

			if (dto.getId() != null && existingById.containsKey(dto.getId())) {
				// Actualizar existente por ID
				service = existingById.remove(dto.getId());
			} else if (existingByServiceId.containsKey(dto.getServiceId())) {
				// Ya existe uno con ese serviceId y projectId
				service = existingByServiceId.get(dto.getServiceId());
				existingById.remove(service.getId());
			} else {
				// Nuevo servicio
				service = new ProjectService();
				service.setProject(project);
			}

			// Asignar campos
			service.setDescription(dto.getDescription());
			service.setMeasurement(dto.getMeasurement());
			service.setService(serviceRepository.getReferenceById(dto.getServiceId()));

			log.info("🛠 Procesado servicio - ID: {}, serviceId: {}", service.getId(), dto.getServiceId());
			updatedList.add(service);
		}

		log.info("📌 Servicios EXISTENTES antes de actualizar: {}", existingById.keySet());

		// 5. Eliminar los servicios no presentes en la nueva lista
		if (!existingById.isEmpty()) {
			log.info("🗑 Eliminando servicios no presentes en el nuevo JSON: {}", existingById.keySet());
			projectServiceRepository.deleteAll(existingById.values());
		}

		// 6. Guardar servicios y proyecto
		projectServiceRepository.saveAll(updatedList);
		Project saved = projectRepository.save(project);

		// 7. Mapear respuesta
		ProjectDTO response = projectMapper.toDTO(saved);
		return response;
	}

	// **********************************************************************
	// probando actualiza 2 que borra y agrega todo lo nuevo

	@Transactional
	public ProjectDTO replaceProjectServices(Long projectId, ProjectDTO projectDTO) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Proyecto no encontrado con id: " + projectId));

		// 🗑 1. Eliminar servicios actuales
		List<ProjectService> existingServices = projectServiceRepository.findByProjectId(projectId);
		if (!existingServices.isEmpty()) {
			projectServiceRepository.deleteAll(existingServices);
			projectServiceRepository.flush(); // 👈 IMPORTANTE
			log.info("🗑 Servicios borrados del proyecto {}", projectId);
		}

		// 🧱 2. Agregar los nuevos servicios
		List<ProjectService> newServices = new ArrayList<>();
		for (ProjectServiceDTO dto : projectDTO.getServices()) {
			if (dto.getServiceId() == null) {
				continue;
			}

			ProjectService service = new ProjectService();
			service.setProject(project);
			service.setDescription(dto.getDescription());
			service.setMeasurement(dto.getMeasurement());
			service.setService(serviceRepository.getReferenceById(dto.getServiceId()));
			newServices.add(service);
			project.setLastDateStatusChange(LocalDateTime.now());
		}
		projectServiceRepository.saveAll(newServices);
		return projectMapper.toDTO(project);
	}

	// ******************************************************************

	// REVISAR!!!
	public ProjectDTO selectBidder(Long projectId, Long bidderId) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new RuntimeException("Project not found"));

		project.setSelectedBidder(userRepository.getReferenceById(bidderId));
		project.setStatus(ProjectStatus.IN_PROGRESS);

		return projectMapper.toDTO(projectRepository.save(project));
	}

	public ProjectDTO getProject(Long id) {
		Project project = projectRepository.getReferenceById(id);
		return projectMapper.toDTO(project);
	}

	public void deleteProject(Long id) {
		projectRepository.deleteById(id);
	}

	// PROYECTOS AGRUPADOS POR CLIENTE

	// SIN OPTIMIZAR ----
	public Map<Long, List<ProjectDTO>> getProjectsGroupedByClient() {
		List<Project> allProjects = projectRepository.findAll();
		return allProjects.stream().map(projectMapper::toDTO).collect(Collectors.groupingBy(ProjectDTO::getClientId));
	}

	// OPTIMIZADA CON JPA
	public List<ProjectClientGroupDTO> getGroupedProjectSummaries() {
		return projectRepository.findGroupedProjectSummaries();
	}

	// CLIENTE Y SUS PROYECTOS
	public List<ProjectDTO> getProjectsByClientId(Long clientId) {
		return projectRepository.findByClientIdOrderByLastDateStatusChangeDesc(clientId).stream()
				.map(projectMapper::toDTO).collect(Collectors.toList());
	}

	// lista los proyectos PENDIENTES
	public List<ProjectDTO> getPendingProjectsByBidderId(Long bidderId) {
		return projectRepository.findBySelectedBidderIdAndStatus(bidderId, ProjectStatus.PENDING_BIDDER).stream()
				.map(projectMapper::toDTO).collect(Collectors.toList());
	}

	public List<ProjectDTO> getProjectsByBidderId(Long bidderId) {
		return projectRepository.findBySelectedBidderIdOrderByLastDateStatusChangeDesc(bidderId).stream()
				.map(projectMapper::toDTO).toList();
	}

	// fecha de expiracion
	public void updateProjectLastDateStatusChange(Project project) {
		project.setLastDateStatusChange(LocalDateTime.now());
	}

	// --------------- SERVICIOS DE EDITAR PROYECTO --------
	@Transactional
	public ProjectTitleDTO updateProjectTitle(Long projectId, String newTitle) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Proyecto no encontrado con id: " + projectId));

		project.setTitle(newTitle);
		projectRepository.save(project);

		return new ProjectTitleDTO(project.getTitle());
	}

	// --- Calculo para proyecto con bidder asignado ---

	public BidderQuoteDTO calculateQuoteForSelectedBidder(Long projectId) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new BusinessException("Proyecto no encontrado"));

		User bidder = project.getSelectedBidder();
		if (bidder == null) {
			throw new BusinessException("El proyecto no tiene un profesional asignado");
		}

		QuotePreviewDTO dto = projectToQuotePreviewMapper.map(project);
		// Filtra para este bidder
		BidderQuoteDTO quote = quoteService.calculateQuotesPreview(dto).stream()
				.filter(q -> q.getBidderId().equals(bidder.getId())).findFirst().orElseThrow(
						() -> new BusinessException("No se pudo calcular la cotización para el profesional asignado"));

		// Aquí agregas manualmente los datos que vienen del Project
		quote.setIncrementPrice(project.getIncrementPrice());
		quote.setIncrementText(project.getIncrementText());
		quote.setStartDate(project.getStartDate());

		return quote;
	}

	// --- Metodos de Estados de Proyectos ---

	public boolean isProjectDraft(Long id) {
		ProjectStatus status = projectRepository.findStatusById(id);

		if (status == null) {
			throw new BusinessException("Proyecto no encontrado");
		}

		return status == ProjectStatus.DRAFT;
	}

	public boolean isProjectPending_bidder(Long id) {
		ProjectStatus status = projectRepository.findStatusById(id);

		if (status == null) {
			throw new BusinessException("Proyecto no encontrado");
		}

		return status == ProjectStatus.PENDING_BIDDER;
	}

	public boolean isProjectPending_payment(Long id) {
		ProjectStatus status = projectRepository.findStatusById(id);

		if (status == null) {
			throw new BusinessException("Proyecto no encontrado");
		}

		return status == ProjectStatus.PENDING_PAYMENT;
	}

	public boolean isProjectCanceled(Long id) {
		ProjectStatus status = projectRepository.findStatusById(id);

		if (status == null) {
			throw new BusinessException("Proyecto no encontrado");
		}

		return status == ProjectStatus.CANCELLED;
	}

	public ClientSummaryDTO getClientSummaryFromProject(Long projectId) {
		ProjectDTO project = getProject(projectId); // Ya lo tienes implementado

		Long clientId = project.getClientId();
		UserDTO user = userService.getUserById(clientId); // Ya existe

		return new ClientSummaryDTO(user.getId(), user.getName(), user.getSurname(), user.getEmail(),
				user.getPhoneNumber(), user.getAddress(), user.getPostalCode(), user.getCity(), user.getCountry());
	}

	/**
	 * Cambia el estado de un proyecto, resetea lastDateStatusChange y dispara la
	 * notificación “inmediata” si corresponde.
	 */
	@Transactional
	public void changeState(Long projectId, ProjectStatus newStatus, ProjectStatus oldStatus) {
		Project project = projectRepository.findById(projectId)
				.orElseThrow(() -> new EntityNotFoundException("Proyecto no encontrado: " + projectId));

		project.setStatus(newStatus);
		project.setLastDateStatusChange(LocalDateTime.now());
		projectRepository.save(project);

		// Notificaciones “inmediatas” al entrar en ciertos estados:
		switch (newStatus) {
		case PENDING_BIDDER:
			// 1) aviso al cliente
			// notificationService.createForClientBidRequest(project);
			// 2) aviso al bidder
			// notificationService.createForBidderAssignment(project);
			// 1) aviso al cliente
			notificationService.createClientOrdered(project);
			// 2) aviso al bidder
			notificationService.createBidderOrdered(project);
			break;
		case PENDING_CLIENT:
			notificationService.createClientMoreInformation(project);
			break;
		case PENDING_PAYMENT:
			notificationService.createForPendingPayment(project);
			break;
		case ORDERED:
			// 1) aviso al cliente
			notificationService.createClientOrdered(project);
			// 2) aviso al bidder
			notificationService.createBidderOrdered(project);
			break;
		case IN_PROGRESS:
			// 1) aviso al cliente
			notificationService.createClientInProgress(project);
			// 2) aviso al bidder
			notificationService.createBidderInProgress(project);
			break;
		case COMPLETED:
			// 1) aviso al cliente
			notificationService.createClientCompleted(project);
			// 2) aviso al bidder
			notificationService.createBidderCompleted(project);
			break;
		case CANCELLED:
			// 1) aviso al cliente
			notificationService.createClientCancelled(project, oldStatus);
			// 2) aviso al bidder
			notificationService.createBidderCancelled(project, oldStatus);
			break;
		default:
			// no hay notificación inmediata para otros estados
		}
	}

	public boolean hasBidderResponded(Long projectId) {
		BidderQuoteDTO quote = calculateQuoteForSelectedBidder(projectId);

		if (quote == null)
			return false;

		return (quote.getStartDate() != null)
				|| (quote.getIncrementText() != null && !quote.getIncrementText().isBlank())
				|| (quote.getTotalPrice() != null && quote.getTotalPrice().doubleValue() > 0);
	}

}