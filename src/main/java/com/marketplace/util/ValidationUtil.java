package com.marketplace.util;

import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;

import com.marketplace.config.Constants;

@Component
public class ValidationUtil {

	private static final String EMAIL_REGEX = "^[a-zA-Z0-9_]+(?:\\.[a-zA-Z0-9_]+)*@[a-zA-Z0-9_]+(?:\\.[a-zA-Z0-9_]+)*(?:\\.(com|net|org|edu|es))$";
	private static final String PASSWORD_REGEX = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9]).{8,}$";
	private static final String PHONE_REGEX = "^[0-9]{9}$";
	private static final String DNI_REGEX = "^[0-9]{8}[A-Z]$";
	private static final String CIF_REGEX = "^[ABCDEFGHJNPQRSUVW]\\d{7}[0-9A-J]$";

	/**
	 * Valida un DNI español (8 dígitos + letra)
	 */
	public boolean isValidDni(String dni) {
		if (!StringUtils.hasText(dni))
			return false;
		String up = dni.trim().toUpperCase();
		if (!up.matches(DNI_REGEX))
			return false;

		String letras = "TRWAGMYFPDXBNJZSQVHLCKE";
		int num = Integer.parseInt(up.substring(0, 8));
		return letras.charAt(num % 23) == up.charAt(8);
	}

	/**
	 * Valida un CIF español
	 */
	public boolean isValidCif(String cif) {
		if (!StringUtils.hasText(cif))
			return false;
		String up = cif.trim().toUpperCase();
		if (!up.matches(CIF_REGEX))
			return false;

		char letter = up.charAt(0);
		String body = up.substring(1, 8);
		char control = up.charAt(8);

		// 1) suma pares
		int sumPares = 0;
		for (int i = 1; i < 7; i += 2) {
			sumPares += Character.getNumericValue(body.charAt(i));
		}
		// 2) suma impares*2 y suma de dígitos
		int sumImpares = 0;
		for (int i = 0; i < 7; i += 2) {
			int d = Character.getNumericValue(body.charAt(i)) * 2;
			sumImpares += d / 10 + d % 10;
		}
		int total = sumPares + sumImpares;
		int unidad = total % 10;
		int digit = (unidad == 0) ? 0 : 10 - unidad;
		char digitChar = Character.forDigit(digit, 10);
		char letterChar = "JABCDEFGHI".charAt(digit);

		// Tipos de control según letra inicial
		String numOnly = "ABEH";
		String letOnly = "NPQSWR";
		if (numOnly.indexOf(letter) >= 0) {
			return control == digitChar;
		} else if (letOnly.indexOf(letter) >= 0) {
			return control == letterChar;
		} else {
			return control == digitChar || control == letterChar;
		}
	}

	/**
	 * Valida "nif" genérico: puede ser DNI o CIF
	 */
	public boolean isValidDocumento(String doc, boolean esParticular) {
		return esParticular ? isValidDni(doc) : isValidCif(doc);
	}

	public boolean isValidEmail(String email) {
		return email != null && email.matches(EMAIL_REGEX);
	}

	public boolean isValidPassword(String password) {
		return password != null && password.matches(PASSWORD_REGEX);
	}

	public boolean isValidPhone(String phoneNumber) {
		return phoneNumber != null && phoneNumber.matches(PHONE_REGEX);
	}

	public boolean isValidRating(int rating) {
		return rating >= Constants.MIN_RATING && rating <= Constants.MAX_RATING;
	}
}
