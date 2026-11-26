package com.marketplace.dto.request;

import java.math.BigDecimal;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Data
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class ServicePreviewDTO {
	private Long serviceId;
	private Long parentId;
	private BigDecimal cantidad;
	private List<ResponseDTO> respuestas;

}
