package com.marketplace.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ProjectSpecDTO {
    private Long id;
    private Long projectId;
    private ProjectSpecsOptionDTO option;

}