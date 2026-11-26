package com.marketplace.service;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.stereotype.Service;

import com.marketplace.dto.BidderServicesOptionsDTO;
import com.marketplace.entity.BidderServiceM;
import com.marketplace.entity.BidderServicesOptions;
import com.marketplace.entity.ServicesOptions;
import com.marketplace.exception.ResourceNotFoundException;
import com.marketplace.mapper.BidderServicesOptionsMapper;
import com.marketplace.repository.BidderServicesOptionsRepository;
import com.marketplace.repository.ServicesOptionsRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class BidderServicesOptionsService {
	private final BidderServicesOptionsRepository bidderServicesOptionsRepository;
	private final ServicesOptionsRepository servicesOptionsRepository;
	private final BidderServicesOptionsMapper bidderServicesOptionsMapper;
	private final UserService userService;

	public List<BidderServicesOptionsDTO> getByBidder(Long bidderId) {

		return bidderServicesOptionsRepository.findByBidderId(bidderId).stream().map(bidderServicesOptionsMapper::toDto)
				.toList();
	}

	/*
	 * Crear registros*
	 */
	@Transactional
	public void createDefaultsFor(BidderServiceM bidderService) {

		List<ServicesOptions> catalogOpts = servicesOptionsRepository
				.findByServiceId(bidderService.getService().getId());

		catalogOpts.stream().filter(ServicesOptions::getIncrement).forEach(opt -> {

			boolean exists = bidderServicesOptionsRepository
					.findByBidderServiceIdAndOptionId(bidderService.getId(), opt.getId()).isPresent();

			if (!exists) {
				BidderServicesOptions row = new BidderServicesOptions();
				row.setBidderService(bidderService);
				row.setOption(opt);
				row.setPrice(BigDecimal.ZERO);
				bidderServicesOptionsRepository.save(row);
			}
		});
	}

	/*
	 * Upsert *
	 */
	@Transactional
	public void upsertPrices(List<BidderServicesOptionsDTO> dtos) {

		for (BidderServicesOptionsDTO dto : dtos) {
			if (dto.getPrice() == null) {
				continue;
			}

			BidderServicesOptions entity;

			if (dto.getId() != null) {
				entity = bidderServicesOptionsRepository.findById(dto.getId())
						.orElseThrow(() -> new ResourceNotFoundException("Opción inexistente"));

			} else {
				entity = bidderServicesOptionsRepository
						.findByBidderServiceIdAndOptionId(dto.getBidderServiceId(), dto.getOptionId()).orElse(null);

				if (entity == null) { // INSERT
					entity = bidderServicesOptionsMapper.toEntity(dto);
				}
			}

			entity.setPrice(dto.getPrice());
			bidderServicesOptionsRepository.save(entity);
		}
	}

}
