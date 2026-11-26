package com.marketplace.exception.handler;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ControllerAdvice;
import org.springframework.web.bind.annotation.ExceptionHandler;

import com.marketplace.exception.ApiError;
import com.marketplace.exception.BusinessException;
import com.marketplace.exception.ResourceNotFoundException;

@ControllerAdvice
public class GlobalExceptionHandler {

	@ExceptionHandler(ResourceNotFoundException.class)
	public ResponseEntity<ApiError> handleResourceNotFound(ResourceNotFoundException ex) {
		ApiError error = new ApiError();
		error.setStatus(HttpStatus.NOT_FOUND);
		error.setDate(LocalDateTime.now());
		error.setMessage(ex.getMessage());
		return ResponseEntity.status(HttpStatus.NOT_FOUND).body(error);
	}

	@ExceptionHandler(BusinessException.class)
	public ResponseEntity<ApiError> handleBusinessException(BusinessException ex) {
		ApiError error = new ApiError();
		error.setStatus(HttpStatus.BAD_REQUEST);
		error.setDate(LocalDateTime.now());
		error.setMessage(ex.getMessage());
		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
	}

	@ExceptionHandler(Exception.class)
	public ResponseEntity<ApiError> handleGenericException(Exception ex) {
		ApiError error = new ApiError();
		error.setStatus(HttpStatus.INTERNAL_SERVER_ERROR);
		error.setDate(LocalDateTime.now());
		error.setMessage("Ha ocurrido un error inesperado. Contacte al soporte.");
		ex.printStackTrace(); // opcional: log o error en consola
		return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
	}

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ApiError> handleValidationErrors(MethodArgumentNotValidException ex) {
		ApiError error = new ApiError();
		error.setStatus(HttpStatus.BAD_REQUEST);
		error.setDate(LocalDateTime.now());

		Map<String, String> fieldErrors = new HashMap<>();
		ex.getBindingResult().getFieldErrors().forEach(e -> {
			fieldErrors.put(e.getField(), e.getDefaultMessage());
		});

		// Podés mostrar un resumen o dejar los detalles por campo
		error.setMessage("Validación fallida: " + fieldErrors.toString());

		return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(error);
	}
}
