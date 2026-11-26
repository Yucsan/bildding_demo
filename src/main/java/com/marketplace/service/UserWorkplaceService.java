package com.marketplace.service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.marketplace.dto.UserWorkplaceDTO;
import com.marketplace.entity.User;
import com.marketplace.entity.UserWorkplace;
import com.marketplace.mapper.UserWorkplaceMapper;
import com.marketplace.repository.UserRepository;
import com.marketplace.repository.UserWorkplaceRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@RequiredArgsConstructor
public class UserWorkplaceService {

	private final UserWorkplaceRepository userWorkplaceRepository;
	private final UserRepository userRepository;
	private final UserWorkplaceMapper userWorkplaceMapper;

	@Transactional
	public UserWorkplaceDTO createOrUpdate(Long userId, UserWorkplaceDTO dto) {
		UserWorkplace uw;

		if (dto.getId() != null) {
			uw = userWorkplaceRepository.findById(dto.getId())
					.orElseThrow(() -> new RuntimeException("Workplace no encontrado: " + dto.getId()));
		} else {
			uw = new UserWorkplace();
			User user = userRepository.findById(userId)
					.orElseThrow(() -> new RuntimeException("Usuario no encontrado: " + userId));
			uw.setUser(user);
		}

		uw.setCity(dto.getCity());
		uw.setCountry(dto.getCountry());
		uw.setDescription(dto.getDescription());

		UserWorkplace saved = userWorkplaceRepository.save(uw);
		return userWorkplaceMapper.toDTO(saved);
	}

	public List<UserWorkplaceDTO> findByUser(Long userId) {
		return userWorkplaceRepository.findByUserId(userId).stream().map(userWorkplaceMapper::toDTO)
				.collect(Collectors.toList());
	}

	@Transactional
	public void delete(Long userId, Long workplaceId) {
		UserWorkplace uw = userWorkplaceRepository.findById(workplaceId)
				.orElseThrow(() -> new RuntimeException("Workplace no encontrado: " + workplaceId));

		if (!uw.getUser().getId().equals(userId)) {
			throw new RuntimeException("No autorizado para eliminar este workplace");
		}

		userWorkplaceRepository.delete(uw);
	}
}
