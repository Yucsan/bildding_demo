package com.marketplace.service;

import org.springframework.stereotype.Service;

import com.marketplace.dto.StripeAccountStatusDTO;
import com.stripe.exception.StripeException;
import com.stripe.model.Account;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class StripeService {

	/**
	 * Verifica si la cuenta Stripe está lista para recibir pagos (payouts).
	 *
	 * @param stripeAccountId ID de la cuenta del bidder
	 * @return true si charges y payouts están habilitados
	 * @throws StripeException si falla la comunicación con Stripe
	 */
	public boolean isAccountReadyForPayout(String stripeAccountId) throws StripeException {
		Account account = retrieveAccount(stripeAccountId);

		boolean chargesEnabled = Boolean.TRUE.equals(account.getChargesEnabled());
		boolean payoutsEnabled = Boolean.TRUE.equals(account.getPayoutsEnabled());

		log.info("🔍 Cuenta Stripe {} - chargesEnabled: {}, payoutsEnabled: {}", stripeAccountId, chargesEnabled,
				payoutsEnabled);

		return chargesEnabled && payoutsEnabled;
	}

	/**
	 * Recupera los detalles completos de una cuenta Stripe.
	 */
	public Account retrieveAccount(String stripeAccountId) throws StripeException {
		return Account.retrieve(stripeAccountId);
	}

	public StripeAccountStatusDTO getStripeAccountStatus(String stripeAccountId) throws StripeException {
		Account account = Account.retrieve(stripeAccountId);

		return new StripeAccountStatusDTO(Boolean.TRUE.equals(account.getChargesEnabled()),
				Boolean.TRUE.equals(account.getPayoutsEnabled()), Boolean.TRUE.equals(account.getDetailsSubmitted()),
				account.getEmail(), account.getId());
	}

}
