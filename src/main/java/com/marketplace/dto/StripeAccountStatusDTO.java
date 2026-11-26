package com.marketplace.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class StripeAccountStatusDTO {
	private boolean chargesEnabled;
	private boolean payoutsEnabled;
	private boolean detailsSubmitted;
	private String email;
	private String accountId;
}
