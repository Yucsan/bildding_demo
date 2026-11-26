package com.marketplace.controller;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.marketplace.dto.CreateServiceDTO;
import com.marketplace.dto.ServiceDTO;
import com.marketplace.dto.ServiceSummaryDTO;
import com.marketplace.entity.ServiceM;
import com.marketplace.exception.ApiError;
import com.marketplace.exception.ResourceNotFoundException;
import com.marketplace.repository.ServiceRepository;
import com.marketplace.service.ServiceManagementService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/services")
@RequiredArgsConstructor
public class ServiceController {
	private final ServiceManagementService serviceManagementService;
	ServiceRepository serviceRepository;

	/*
	 * @GetMapping("/all") public Page<ServiceDTO> getServicesByKeyword(
	 * 
	 * @RequestParam(value = "keyword", required = false, defaultValue = "") String
	 * keyword,
	 * 
	 * @RequestParam(value = "page", defaultValue = "0") int page,
	 * 
	 * @RequestParam(value = "size", defaultValue = "10") int size) {
	 * 
	 * Pageable pageable = PageRequest.of(page, size);
	 * 
	 * // Llamar al método de repositorio con la paginación y la palabra clave
	 * return serviceManagementService.searchServicesByName(keyword, pageable); }
	 * 
	 */
	/* --------GETTERS------------ */

	/* Muestra todos los servicios existentes */
	@GetMapping("/all")
	public List<ServiceDTO> getServices() {
		return serviceManagementService.getServices();
	}

	/*
	 * @GetMapping("/names") public List<ServiceSummaryDTO> getServicesNames() {
	 * return serviceManagementService.getServicesNames(); }
	 * 
	 * @GetMapping("/names/parents") public List<ServiceSummaryDTO>
	 * getServicesParentsNames() { return
	 * serviceManagementService.getServicesParentsNames(); }
	 * 
	 * @GetMapping("/names/{parentId}") public List<ServiceSummaryDTO>
	 * getSubServicesByParent(@PathVariable Long parentId) { return
	 * serviceManagementService.getSubservicesByParentNames(parentId); }
	 * 
	 * /* Muestra todos los servicios padres existentes
	 */

	@GetMapping("/bidder/{bidderId}")
	public ResponseEntity<List<ServiceDTO>> getServicesByBidder(@PathVariable Long bidderId) {
		List<ServiceDTO> services = serviceManagementService.getServicesByBidder(bidderId);
		return ResponseEntity.ok(services);
	}

	@GetMapping("/test")
	public List<String> test() {
		return serviceRepository.findAll().stream().map(ServiceM::getName).toList();
	}

	@GetMapping("/summary")
	public ResponseEntity<List<ServiceSummaryDTO>> getServicesForFrontend(
			@RequestParam(defaultValue = "es") String lang) {

		Locale locale = Locale.forLanguageTag(lang);
		return ResponseEntity.ok(serviceManagementService.getServicesForFrontend(locale));
	}

	@GetMapping("/root")
	public List<ServiceDTO> getRootServices() {
		return serviceManagementService.getRootServices();
	}

	/* Muestra todos los servicios cuyo padre es parentId */
	@GetMapping("/parent/{parentId}")
	public List<ServiceDTO> getServicesByParent(@PathVariable Long parentId) {
		return serviceManagementService.getServicesByParent(parentId);
	}

	@GetMapping("/{serviceId}")
	public ServiceDTO getServicesById(@PathVariable Long serviceId) {
		return serviceManagementService.getServicesById(serviceId);
	}

	// Updated method to support pagination
	// no funciona
	@GetMapping("/search/{name}")
	public Page<ServiceDTO> searchServices(@RequestParam String name, @RequestParam(defaultValue = "0") int page,
			@RequestParam(defaultValue = "10") int size) {
		Pageable pageable = PageRequest.of(page, size);
		return serviceManagementService.searchServicesByName(name, pageable);
	}

	/* --------POSTS------------ */
	// mirar cual es la raiz de este metodo
	@PostMapping
	public ResponseEntity<ServiceDTO> createService(@RequestBody CreateServiceDTO createserviceDTO) {
		return ResponseEntity.ok(serviceManagementService.createService(createserviceDTO));
	}

	@PostMapping("/{parentId}/subservice/{subServiceId}")
	public ResponseEntity<ServiceDTO> addExistingSubService(@PathVariable Long parentId,
			@PathVariable Long subServiceId) {
		ServiceDTO updated = serviceManagementService.addExistingSubService(parentId, subServiceId);
		return ResponseEntity.ok(updated);
	}

	@PostMapping("/{parentId}/subservice")
	public ResponseEntity<ServiceDTO> createSubService(@PathVariable Long parentId,
			@RequestBody CreateServiceDTO subServiceDTO) {
		ServiceDTO created = serviceManagementService.createSubService(parentId, subServiceDTO);
		return ResponseEntity.ok(created);
	}

	/* --------PUTS--------------- */
	@PutMapping("/{serviceId}")
	public ResponseEntity<ServiceDTO> editService(@RequestBody CreateServiceDTO serviceDTO,
			@PathVariable Long serviceId) {
		ServiceDTO modified = serviceManagementService.editService(serviceDTO, serviceId);
		return ResponseEntity.ok(modified);
	}

	/* --------DELETES------------ */
	@DeleteMapping("/{serviceId}")
	public ResponseEntity<String> deleteService(@PathVariable Long serviceId) {
		serviceManagementService.deleteService(serviceId);
		return ResponseEntity.ok("Servicio con ID " + serviceId + " eliminado correctamente.");
	}

	@DeleteMapping("/subservices/{serviceId}")
	public ResponseEntity<String> deleteSubservices(@PathVariable Long serviceId) {
		serviceManagementService.deleteSubServicesOf(serviceId);
		return ResponseEntity.ok("Subservicios del ID " + serviceId + " eliminado correctamente.");
	}

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ApiError> handleServicioNoEncontrado(ResourceNotFoundException ex) {
		ApiError apiError = new ApiError();
		apiError.setStatus(HttpStatus.NOT_FOUND);
		apiError.setDate(LocalDateTime.now());
		apiError.setMessage(ex.getMessage());
		return ResponseEntity.status(HttpStatus.NOT_FOUND).body(apiError);
	}

}
