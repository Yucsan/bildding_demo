package com.marketplace.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import com.marketplace.dto.CreateServiceDTO;
import com.marketplace.dto.ServiceDTO;
import com.marketplace.dto.ServiceSummaryDTO;
import com.marketplace.entity.BidderServiceM;
import com.marketplace.entity.ServiceM;
import com.marketplace.exception.ResourceNotFoundException;
import com.marketplace.mapper.ServiceMapper;
import com.marketplace.mapper.ServiceSummaryMapper;
import com.marketplace.repository.BidderServiceRepository;
import com.marketplace.repository.ServiceRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class ServiceManagementService {
	private final ServiceRepository serviceRepository;
	private final BidderServiceRepository bidderServiceRepository;
	private final ServiceMapper serviceMapper;
	private final ServiceSummaryMapper serviceSummaryMapper;

	/******* SERVICE **********/
	// POSTS
	public ServiceDTO createService(CreateServiceDTO createServiceDTO) {
		ServiceM service = serviceMapper.fromCreateDTO(createServiceDTO);

		if (createServiceDTO.getParentServiceId() != null) {
			ServiceM parentService = serviceRepository.findById(createServiceDTO.getParentServiceId())
					.orElseThrow(() -> new RuntimeException("Parent service not found"));
			service.setParentService(parentService);
			// No hace falta inyeccion de dependencias a subServices, JPA lo maneja
		}

		ServiceM saved = serviceRepository.save(service);
		return serviceMapper.toDTO(saved);
	}

	public ServiceDTO addExistingSubService(Long parentId, Long subServiceId) {
		if (parentId.equals(subServiceId)) {
			throw new IllegalArgumentException("Un servicio no puede ser su propio subservicio.");
		}

		ServiceM parent = serviceRepository.findById(parentId)
				.orElseThrow(() -> new ResourceNotFoundException("Servicio padre no encontrado"));

		ServiceM subService = serviceRepository.findById(subServiceId)
				.orElseThrow(() -> new ResourceNotFoundException("Subservicio no encontrado"));

		subService.setParentService(parent);
		ServiceM saved = serviceRepository.save(subService);

		return serviceMapper.toDTO(saved);
	}

	public ServiceDTO createSubService(Long parentId, CreateServiceDTO subServiceDTO) {
		ServiceM parentService = serviceRepository.findById(parentId)
				.orElseThrow(() -> new ResourceNotFoundException("Servicio padre no encontrado"));

		ServiceM subService = serviceMapper.fromCreateDTO(subServiceDTO);
		subService.setParentService(parentService);

		ServiceM saved = serviceRepository.save(subService);
		return serviceMapper.toDTO(saved);
	}

	// GETTERS
	public List<ServiceDTO> getRootServices() {

		return serviceRepository.findByParentServiceIsNull().stream().map(serviceMapper::toDTO)
				.collect(Collectors.toList());
	}

	// probar esto
	public List<ServiceDTO> getServices() {
		return serviceRepository.findAll().stream().map(serviceMapper::toDTO).collect(Collectors.toList());
	}

	/*
	 * public List<ServiceSummaryDTO> getServicesNames() { return
	 * serviceRepository.findAll().stream().map(serviceSummaryMapper::toDTO).collect
	 * (Collectors.toList()); }
	 * 
	 * public List<ServiceSummaryDTO> getServicesParentsNames() { return
	 * serviceRepository.findByParentServiceIsNull().stream().map(
	 * serviceSummaryMapper::toDTO) .collect(Collectors.toList()); }
	 * 
	 * public List<ServiceSummaryDTO> getSubservicesByParentNames(Long parentId) {
	 * return serviceRepository.findByParentServiceId(parentId).stream().map(
	 * serviceSummaryMapper::toDTO) .collect(Collectors.toList()); }
	 */
	public List<ServiceSummaryDTO> getServicesForFrontend(Locale locale) {
		List<ServiceM> all = serviceRepository.findAllByOrderByParentServiceIdAscIdAsc();
		return serviceSummaryMapper.toDTOWithSubservices(all, locale);
	}

	public List<ServiceDTO> getServicesByParent(Long parentId) {
		return serviceRepository.findByParentServiceId(parentId).stream().map(serviceMapper::toDTO)
				.collect(Collectors.toList());
	}

	public ServiceDTO getServicesById(Long id) {
		return serviceMapper.toDTO(serviceRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Service " + id + " not found")));
	}

	public Page<ServiceDTO> searchServicesByName(String keyword, Pageable pageable) {
		return serviceRepository.findByNameContainingIgnoreCase(keyword, pageable).map(serviceMapper::toDTO);
	}

	public List<ServiceDTO> getServicesByBidder(Long bidderId) {
		// 1. Recuperar todas las relaciones bidder→servicio
		List<BidderServiceM> bidderServices = bidderServiceRepository.findByBidderId(bidderId);

		// 2. Mapa padreId → ServiceDTO (el DTO del padre sin hijos)
		Map<Long, ServiceDTO> parentMap = new HashMap<>();

		// 3. Recorro todos los registros de bidderServices
		for (BidderServiceM bs : bidderServices) {
			ServiceM service = bs.getService();

			// Si el servicio es un padre (parentService == null)
			if (service.getParentService() == null) {
				Long parentId = service.getId();
				// Si todavía no he añadido este padre al mapa, lo creo “a mano”
				if (!parentMap.containsKey(parentId)) {
					ServiceDTO dtoPadre = new ServiceDTO();
					dtoPadre.setId(service.getId());
					dtoPadre.setName(service.getName());
					dtoPadre.setDescription(service.getDescription());
					dtoPadre.setIcon(service.getIcon());
					// parentServiceId queda null porque no tiene padre
					dtoPadre.setParentServiceId(null);
					// inicializo la lista de subServicios vacía; la iré rellenando más adelante.
					dtoPadre.setSubServices(new ArrayList<>());
					parentMap.put(parentId, dtoPadre);
				}

			} else {
				// Si el servicio es un SUBSERVICIO:
				ServiceM parentEntity = service.getParentService();
				Long parentId = parentEntity.getId();

				// 3.1. Asegurarnos de que el padre exista en el mapa (crearlo “a mano” si no
				// existe)
				if (!parentMap.containsKey(parentId)) {
					// Creamos el DTO del padre sin hijos:
					ServiceDTO dtoPadre = new ServiceDTO();
					dtoPadre.setId(parentEntity.getId());
					dtoPadre.setName(parentEntity.getName());
					dtoPadre.setDescription(parentEntity.getDescription());
					dtoPadre.setIcon(parentEntity.getIcon());
					// parentServiceId → puede tener otro padre, pero en este contexto
					// nos interesa señalar qué padre inmediato usa el bidder para este subServicio.
					dtoPadre.setParentServiceId(
							parentEntity.getParentService() == null ? null : parentEntity.getParentService().getId());
					dtoPadre.setSubServices(new ArrayList<>());
					parentMap.put(parentId, dtoPadre);
				}

				// 3.2. Ahora creamos el DTO del subservicio “a mano” y lo añadimos sólo a ese
				// padre
				ServiceDTO dtoHijo = new ServiceDTO();
				dtoHijo.setId(service.getId());
				dtoHijo.setName(service.getName());
				dtoHijo.setDescription(service.getDescription());
				dtoHijo.setIcon(service.getIcon());
				// El campo parentServiceId del hijo siempre apunta al padre
				dtoHijo.setParentServiceId(parentId);
				// No añadimos sus posibles hijos (ni bidderServices); lista vacía o null:
				dtoHijo.setSubServices(new ArrayList<>());
				// (bidderServices tampoco lo mapeamos aquí)

				// 3.3. Insertamos el dtoHijo en la lista de subServices del padre
				ServiceDTO padreEnMapa = parentMap.get(parentId);
				// Aseguramos que no se duplique (por si hubiera varias filas idénticas)
				boolean yaExiste = padreEnMapa.getSubServices().stream()
						.anyMatch(s -> s.getId().equals(dtoHijo.getId()));
				if (!yaExiste) {
					padreEnMapa.getSubServices().add(dtoHijo);
				}
			}
		}

		// 4. Devolvemos la lista de DTOs de padres, cada uno con su lista de
		// subservicios
		return new ArrayList<>(parentMap.values());
	}

	// DELETES
	@Transactional
	public void deleteService(Long id) {
		ServiceM service = serviceRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Service " + id + " not found"));

		if (service.getParentService() == null) {
			// Es un servicio padre → eliminar subservicios primero
			Set<ServiceM> subServices = service.getSubServices();
			if (subServices != null && !subServices.isEmpty()) {
				for (ServiceM sub : subServices) {
					serviceRepository.delete(sub);
				}
			}
			// Ahora eliminar el padre
			serviceRepository.delete(service);
		} else {
			// Es un subservicio → eliminar solo él
			serviceRepository.delete(service);
		}
	}

	public void deleteSubServicesOf(Long parentId) {
		ServiceM parent = serviceRepository.findById(parentId)
				.orElseThrow(() -> new ResourceNotFoundException("Parent Service " + parentId + " not found"));

		List<ServiceM> subServices = serviceRepository.findByParentServiceId(parentId);

		if (subServices.isEmpty()) {
			return;
		}

		for (ServiceM sub : subServices) {
			serviceRepository.delete(sub);
		}
	}

	// PUTS
	public ServiceDTO editService(CreateServiceDTO edit, Long id) {
		ServiceM existing = serviceRepository.findById(id)
				.orElseThrow(() -> new ResourceNotFoundException("Service " + id + " not found"));

		if (edit.getParentServiceId() != null) {
			if (edit.getParentServiceId().equals(id)) {
				throw new IllegalArgumentException("A service cannot be its own parent");
			}
			ServiceM parent = serviceRepository.findById(edit.getParentServiceId()).orElseThrow(
					() -> new ResourceNotFoundException("Parent service " + edit.getParentServiceId() + " not found"));
			existing.setParentService(parent);
		}

		if (edit.getName() != null) {
			existing.setName(edit.getName());
		}

		if (edit.getDescription() != null) {
			existing.setDescription(edit.getDescription());
		}

		if (edit.getIcon() != null) {
			existing.setIcon(edit.getIcon());
		}

		return serviceMapper.toDTO(serviceRepository.save(existing));
	}

}
