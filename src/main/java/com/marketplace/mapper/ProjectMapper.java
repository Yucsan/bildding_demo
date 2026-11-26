package com.marketplace.mapper;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

import com.marketplace.dto.ProjectDTO;
import com.marketplace.entity.Project;

@Mapper(componentModel = "spring", uses = { ProjectServiceMapper.class })
public interface ProjectMapper {

	@Mapping(source = "id", target = "id")
	@Mapping(source = "client.id", target = "clientId")
	@Mapping(source = "client.name", target = "clientName")
	@Mapping(source = "selectedBidder.id", target = "selectedBidderId")
	@Mapping(source = "selectedBidder.name", target = "selectedBidderName")
	@Mapping(source = "selectedBidder.surname", target = "selectedBidderSurname")
	@Mapping(source = "selectedBidder.companyName", target = "companyName")
	@Mapping(source = "services", target = "services")
	@Mapping(source = "title", target = "title")
	@Mapping(source = "address", target = "address")
	@Mapping(source = "postalCode", target = "postalCode")
	@Mapping(source = "location", target = "location")
	@Mapping(source = "city", target = "city")
	@Mapping(source = "country", target = "country")

	ProjectDTO toDTO(Project project);

	@Mapping(target = "client", ignore = true)
	@Mapping(target = "selectedBidder", ignore = true)
	@Mapping(target = "services", ignore = true)
	@Mapping(source = "title", target = "title")
	@Mapping(source = "address", target = "address")
	@Mapping(source = "postalCode", target = "postalCode")
	@Mapping(source = "location", target = "location")
	@Mapping(source = "city", target = "city")
	@Mapping(source = "country", target = "country")

	Project toEntity(ProjectDTO projectDTO);

}
