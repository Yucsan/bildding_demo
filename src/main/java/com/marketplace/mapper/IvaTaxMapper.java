package com.marketplace.mapper;

import java.util.List;

import org.mapstruct.Mapper;

import com.marketplace.dto.IvaTaxDTO;
import com.marketplace.entity.IvaTax;

@Mapper(componentModel = "spring")
public interface IvaTaxMapper {
	IvaTaxDTO toDto(IvaTax tax);

	List<IvaTaxDTO> toDtoList(List<IvaTax> taxes);
}
