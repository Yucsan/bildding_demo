package com.marketplace.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.ApplyTaxRequest;
import com.marketplace.dto.BidderNotificationRespDTO;
import com.marketplace.dto.BidderQuoteDTO;
import com.marketplace.dto.BidderRequestInfoDTO;
import com.marketplace.dto.ClientResponseInfoDTO;
import com.marketplace.dto.ClientSummaryDTO;
import com.marketplace.dto.ProjectClientGroupDTO;
import com.marketplace.dto.ProjectDTO;
import com.marketplace.dto.QuotePreviewResponse;
import com.marketplace.dto.request.ProjectTitleDTO;
import com.marketplace.dto.request.QuotePreviewDTO;
import com.marketplace.dto.request.SelectBidderRequest;
import com.marketplace.entity.Notification;
import com.marketplace.entity.enums.NotificationType;
import com.marketplace.entity.enums.ProjectStatus;
import com.marketplace.mapper.NotificationMapper;
import com.marketplace.repository.NotificationRepository;
import com.marketplace.service.ProjectManagementService;
import com.marketplace.service.QuoteService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/projects")
@RequiredArgsConstructor
public class ProjectController {

	private final ProjectManagementService projectManagementService;
	private final QuoteService quoteService;
	private final NotificationRepository notificationRepository;
	private final NotificationMapper notificationMapper;

	@GetMapping("/all")
	public List<ProjectDTO> getProjects() {
		return projectManagementService.getServices();
	}

	@PostMapping("/apply-tax")
	public ResponseEntity<Void> applyTax(@RequestBody ApplyTaxRequest request) {
		projectManagementService.applyTaxToProject(request.getProjectId(), request.getIvaTaxes());
		return ResponseEntity.ok().build();
	}

	@PostMapping
	public ResponseEntity<ProjectDTO> createProject(@RequestBody ProjectDTO projectDTO) {
		return ResponseEntity.ok(projectManagementService.createProject(projectDTO));
	}

	@PostMapping("/{id}/clone")
	public ResponseEntity<ProjectDTO> cloneProject(@PathVariable Long id) {
		ProjectDTO cloned = projectManagementService.cloneProject(id);
		return ResponseEntity.ok(cloned);
	}

	@GetMapping("/statuses")
	public ResponseEntity<List<String>> getProjectStatuses() {
		List<String> statuses = List.of(ProjectStatus.values()).stream().map(Enum::name).toList();
		return ResponseEntity.ok(statuses);
	}

	@GetMapping("/{id}/client")
	public ResponseEntity<ClientSummaryDTO> getClientForProject(@PathVariable Long id) {
		return ResponseEntity.ok(projectManagementService.getClientSummaryFromProject(id));
	}

	// ACTUALIZA 1
	@PutMapping("/{id}")
	public ResponseEntity<ProjectDTO> updateProject(@PathVariable Long id, @RequestBody ProjectDTO projectDTO) {
		return ResponseEntity.ok(projectManagementService.updateProject(id, projectDTO));
	}

	@PutMapping("/{id}/bidder-response")
	public ResponseEntity<ProjectDTO> updateBidderResponse(@PathVariable Long id, @RequestBody ProjectDTO dto) {
		ProjectDTO updated = projectManagementService.updateBidderResponse(id, dto);
		return ResponseEntity.ok(updated);
	}

	@PutMapping("/{id}/bidder-request-info")
	public ResponseEntity<Void> bidderRequestInfo(@PathVariable Long id, @RequestBody BidderRequestInfoDTO dto) {
		projectManagementService.handleBidderRequestInfo(id, dto);
		return ResponseEntity.ok().build();
	}

	@PutMapping("/{id}/client-response-info")
	public ResponseEntity<Void> clientRespondsToBidder(@PathVariable Long id, @RequestBody ClientResponseInfoDTO dto) {
		projectManagementService.handleClientResponseInfo(id, dto);
		return ResponseEntity.ok().build();
	}

	// devuelve las conversaciones cliente
	@GetMapping("/project/{projectId}/conversation")
	public ResponseEntity<List<BidderNotificationRespDTO>> getConversationForProject(@PathVariable Long projectId) {
		List<Notification> messages = notificationRepository.findByRelatedIdAndNotificationTypeInOrderByCreatedAtAsc(
				projectId, List.of(NotificationType.MOREINFO_TEXT_RESPONSE_BIDDER,
						NotificationType.MOREINFO_TEXT_RESPONSE_CLIENT));

		return ResponseEntity.ok(messages.stream().map(notificationMapper::toBidderNotificationDTO).toList());
	}

	@GetMapping("/{id}/has-bidder-response")
	public ResponseEntity<Boolean> hasBidderResponded(@PathVariable Long id) {
		boolean hasResponse = projectManagementService.hasBidderResponded(id);
		return ResponseEntity.ok(hasResponse);
	}

	@PutMapping("/{id}/confirm-reservation")
	public ResponseEntity<ProjectDTO> confirmReservation(@PathVariable Long id, @RequestBody ProjectDTO projectDTO) {
		ProjectDTO updated = projectManagementService.confirmReservation(id, projectDTO);
		return ResponseEntity.ok(updated);
	}

	// ACTUALIZA 2 BORRA Y AGREGA TODO NUEVO
	@PutMapping("/{id}/replace-services")
	public ResponseEntity<ProjectDTO> replaceProjectServices(@PathVariable Long id,
			@RequestBody ProjectDTO projectDTO) {
		return ResponseEntity.ok(projectManagementService.replaceProjectServices(id, projectDTO));
	}

	@GetMapping("/{id}")
	public ResponseEntity<ProjectDTO> getProject(@PathVariable Long id) {
		return ResponseEntity.ok(projectManagementService.getProject(id));
	}

	@DeleteMapping("/{id}")
	public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
		projectManagementService.deleteProject(id);
		return ResponseEntity.ok().build();
	}

	// ----- METODOS EDITA PROYECTO DE PROJECTS DETAILS ------------------

	// ACTUALIZA SOLO TÍTULO
	@PutMapping("/{id}/title")
	public ResponseEntity<ProjectTitleDTO> updateProjectTitle(@PathVariable Long id,
			@Valid @RequestBody ProjectTitleDTO dto) {

		ProjectTitleDTO updated = projectManagementService.updateProjectTitle(id, dto.getTitle());
		return ResponseEntity.ok(updated);
	}

	@GetMapping("/client/{clientId}/project-titles")
	public List<String> getProjectTitlesForClient(@PathVariable Long clientId) {
		return projectManagementService.getProjectTitlesForClient(clientId);
	}

	// --------------- metodo de calculo de PRESUPUESTO ---------------------

	@PostMapping("/quote-preview")
	public ResponseEntity<QuotePreviewResponse> getQuotePreview(@Valid @RequestBody QuotePreviewDTO request) {

		System.out.println("📦 Petición recibida: {}" + request);
		QuotePreviewResponse result;
		if (request.getProjectId() != null) {
			// Si viene projectId, actualiza el borrador
			result = quoteService.updateDraft(request);
		} else {
			// Si no, crea uno nuevo
			result = quoteService.previewAndSave(request);
		}

		return ResponseEntity.ok(result);
	}

	@PutMapping("/{projectId}/select-bidder")
	public ResponseEntity<Void> selectBidderForProject(@PathVariable Long projectId,
			@RequestBody SelectBidderRequest request) {
		quoteService.selectBidderForProject(projectId, request);
		return ResponseEntity.ok().build();
	}

	@GetMapping("/{id}/selected-bidder-quote")
	public ResponseEntity<BidderQuoteDTO> getSelectedBidderQuote(@PathVariable Long id) {
		return ResponseEntity.ok(projectManagementService.calculateQuoteForSelectedBidder(id));
	}

	// --- Devuelve un booleano si el proyecto está en DRAFT ---
	@GetMapping("/{id}/is-draft")
	public ResponseEntity<Boolean> isProjectInDraft(@PathVariable Long id) {
		boolean isDraft = projectManagementService.isProjectDraft(id);
		return ResponseEntity.ok(isDraft);
	}

	@GetMapping("/{id}/is-pendingBidder")
	public ResponseEntity<Boolean> isProjectPending_bidder(@PathVariable Long id) {
		boolean isPendingBidder = projectManagementService.isProjectPending_bidder(id); // ✅ CORRECTO
		return ResponseEntity.ok(isPendingBidder);
	}

	@GetMapping("/{id}/is-pendingPayment")
	public ResponseEntity<Boolean> isProjectPending_payment(@PathVariable Long id) {
		boolean isPendingBidder = projectManagementService.isProjectPending_payment(id); // ✅ CORRECTO
		return ResponseEntity.ok(isPendingBidder);
	}

	@GetMapping("/{id}/is-canceled")
	public ResponseEntity<Boolean> isProjectCanceled(@PathVariable Long id) {
		boolean isPendingBidder = projectManagementService.isProjectCanceled(id); // ✅ CORRECTO
		return ResponseEntity.ok(isPendingBidder);
	}

	// --------------- METODOS QUE AGRUPAN

	// para probar este metodo esa seria la sintaxis:
	// http://localhost:8080/bildding/projects/14/select-bidder?bidderId=5

	// este metodo cambia el proyecto de estado de PENDING A IN_PROGRESS
	// REVISARRR!!!!!!!!
	@PostMapping("/{id}/select-bidder")
	public ResponseEntity<ProjectDTO> selectBidder(@PathVariable Long id, @RequestParam Long bidderId) {
		return ResponseEntity.ok(projectManagementService.selectBidder(id, bidderId));
	}

	// Este metodo no es escalable no usar si hay miles de usuarios
	@GetMapping("/by-client")
	public ResponseEntity<Map<Long, List<ProjectDTO>>> getProjectsByClient() {
		return ResponseEntity.ok(projectManagementService.getProjectsGroupedByClient());
	}

	// este si es ESCALABLE
	@GetMapping("/group")
	public ResponseEntity<List<ProjectClientGroupDTO>> getGroupedProjects() {
		return ResponseEntity.ok(projectManagementService.getGroupedProjectSummaries());
	}

	@GetMapping("/by-client/{clientId}")
	public ResponseEntity<List<ProjectDTO>> getProjectsByClientId(@PathVariable Long clientId) {
		return ResponseEntity.ok(projectManagementService.getProjectsByClientId(clientId));
	}

	@GetMapping("/by-bidder/{bidderId}/pending")
	public List<ProjectDTO> getPendingProjects(@PathVariable Long bidderId) {
		return projectManagementService.getPendingProjectsByBidderId(bidderId);
	}

	@GetMapping("/by-bidder/{bidderId}")
	public ResponseEntity<List<ProjectDTO>> getProjectsByBidderId(@PathVariable Long bidderId) {
		return ResponseEntity.ok(projectManagementService.getProjectsByBidderId(bidderId));
	}

}