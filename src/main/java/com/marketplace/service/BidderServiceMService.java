package com.marketplace.service;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.marketplace.dto.BidderServiceDTO;
import com.marketplace.dto.CreateBidderServiceDTO;
import com.marketplace.dto.UpdateBidderServiceDTO;
import com.marketplace.entity.BidderServiceM;
import com.marketplace.entity.ServiceM;
import com.marketplace.entity.User;
import com.marketplace.exception.BusinessException;
import com.marketplace.exception.ResourceNotFoundException;
import com.marketplace.mapper.BidderServiceMapper;
import com.marketplace.repository.BidderServiceRepository;
import com.marketplace.repository.BidderServicesOptionsRepository;
import com.marketplace.repository.ServiceRepository;
import com.marketplace.repository.UserRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class BidderServiceMService {

	private final BidderServicesOptionsRepository bidderServicesOptionsRepository;
	private final BidderServiceMapper bidderServiceMapper;
	private final BidderServiceRepository bidderServiceRepository;
	private final UserRepository userRepository;
	private final ServiceRepository serviceRepository;
	private final BidderServicesOptionsService bidderServicesOptionsService;

	// GET
	// Servicios padre que ofrece un bidder segun sus subservicios.
	public List<String> getParentServiceNamesByBidder(Long bidderId) {
		List<ServiceM> parentServices = bidderServiceRepository.findParentServicesByBidderId(bidderId);
		return parentServices.stream().map(ServiceM::getName).distinct().toList();
	}

	// Subservicios que ofrece un bidder
	public List<BidderServiceDTO> getBidderSubservices(Long bidderId) {
		return bidderServiceRepository.findByBidderId(bidderId).stream()
				.filter(bs -> bs.getService().getParentService() != null).map(service -> {
					BidderServiceDTO dto = bidderServiceMapper.toDTO(service);
					dto.setName(service.getService().getName());
					dto.setParentName(service.getService().getParentService().getName());
					dto.setPriceUnit(service.getService().getMeasurement_unit());
					return dto;
				}).collect(Collectors.toList());
	}

	// POST
	public List<BidderServiceDTO> addBidderService(CreateBidderServiceDTO dto, Long bidderId) {
		if (dto.getPrice() == null || dto.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
			throw new BusinessException("El precio del servicio debe ser mayor que cero");
		}

		List<BidderServiceDTO> result = new ArrayList<>();

		User bidder = userRepository.findById(bidderId)
				.orElseThrow(() -> new ResourceNotFoundException("Bidder not found"));

		ServiceM service = serviceRepository.findById(dto.getServiceId())
				.orElseThrow(() -> new ResourceNotFoundException("Service not found"));

		// Comprobar que no existe la relacion con el Subservicio
		boolean exists = bidderServiceRepository.findByBidderIdAndServiceId(bidderId, service.getId()).size() > 0;
		if (!exists) {
			BidderServiceM entity = new BidderServiceM();
			entity.setBidder(bidder);
			entity.setService(service);
			entity.setPrice(dto.getPrice());
			bidderServiceRepository.save(entity);
			bidderServicesOptionsService.createDefaultsFor(entity);
			result.add(bidderServiceMapper.toDTO(entity));
		}

		// Comprobar que no existe la relacion con el Servicio Padre del Subservicio
		ServiceM parent = service.getParentService();
		if (parent != null) {
			boolean parentExists = bidderServiceRepository.findByBidderIdAndServiceId(bidderId, parent.getId())
					.size() > 0;
			if (!parentExists) {
				BidderServiceM parentEntity = new BidderServiceM();
				parentEntity.setBidder(bidder);
				parentEntity.setService(parent);
				parentEntity.setPrice(BigDecimal.ZERO);
				bidderServiceRepository.save(parentEntity);
				result.add(bidderServiceMapper.toDTO(parentEntity));
			}
		}

		return result;
	}

	// PUT
	@Transactional
	public void updatePrices(Long bidderId, List<UpdateBidderServiceDTO> dtos) {

		for (UpdateBidderServiceDTO dto : dtos) {
			if (dto.getPrice() == null || dto.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
				throw new BusinessException("El precio del servicio debe ser mayor que cero");
			}

			BidderServiceM bs = bidderServiceRepository.findByIdAndBidderId(dto.getBidderServiceId(), bidderId)
					.orElseThrow(() -> new ResourceNotFoundException(
							"El servicio " + dto.getBidderServiceId() + " no pertenece al bidder"));

			bs.setPrice(dto.getPrice());
		}
	}

	// DELETE
	@Transactional
	public void deleteBidderService(Long bidderId, Long bidderServiceId) {

		// Fila a eliminar + info de su padre
		BidderServiceM bs = bidderServiceRepository.findByIdAndBidderIdWithParent(bidderServiceId, bidderId)
				.orElseThrow(() -> new ResourceNotFoundException("Servicio no encontrado"));

		ServiceM parent = bs.getService().getParentService();

		// Borro el sub-servicio
		bidderServiceRepository.deleteByIdAndBidderId(bidderServiceId, bidderId);

		// Si tenia padre ⇒ ¿quedan sub-servicios de ese padre?
		if (parent != null) {
			long restantes = bidderServiceRepository.countSubservicesByParent(bidderId, parent.getId());

			if (restantes == 0) {
				// BORRO también la fila padre (misma tabla) usando service_id
				bidderServiceRepository.deleteByBidderIdAndServiceId(bidderId, parent.getId());
			}
		}
	}

}
