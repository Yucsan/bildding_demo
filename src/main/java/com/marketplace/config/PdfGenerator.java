package com.marketplace.config;

import java.io.ByteArrayOutputStream;
import java.util.List;

import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;
import org.thymeleaf.templateresolver.ClassLoaderTemplateResolver;

import com.marketplace.dto.InvoiceItemsDTO;
import com.openhtmltopdf.pdfboxout.PdfRendererBuilder;

public class PdfGenerator {

	private final TemplateEngine templateEngine;

	public PdfGenerator() {
		ClassLoaderTemplateResolver resolver = new ClassLoaderTemplateResolver();
		resolver.setSuffix(".html");
		resolver.setPrefix("templates/");
		resolver.setTemplateMode("HTML");
		resolver.setCharacterEncoding("UTF-8");

		this.templateEngine = new TemplateEngine();
		this.templateEngine.setTemplateResolver(resolver);
	}

	public byte[] generateInvoicePdf(String invoiceNumber, String invoiceDate, String clientName, String clientEmail,
			String clientAddress, String clientNif, String bidderName, String bidderEmail, String bidderAddress,
			String bidderNif, String logoBase64, List<InvoiceItemsDTO> items, String subtotal, String tax, String total,
			String paymentType, String ivaPercentage) {
		Context context = new Context();
		context.setVariable("invoiceNumber", invoiceNumber);
		context.setVariable("invoiceDate", invoiceDate);
		context.setVariable("clientName", clientName);
		context.setVariable("clientEmail", clientEmail);
		context.setVariable("clientAddress", clientAddress);
		context.setVariable("clientNif", clientNif);
		context.setVariable("bidderName", bidderName);
		context.setVariable("bidderEmail", bidderEmail);
		context.setVariable("bidderAddress", bidderAddress);
		context.setVariable("bidderNif", bidderNif);
		context.setVariable("logoBase64", logoBase64);
		context.setVariable("items", items);
		context.setVariable("subtotal", subtotal);
		context.setVariable("tax", tax);
		context.setVariable("total", total);
		context.setVariable("paymentMethod", "Transferencia bancaria");
		context.setVariable("paymentType", paymentType);
		context.setVariable("ivaPercentage", ivaPercentage);

		String html = templateEngine.process("invoice", context);

		try (ByteArrayOutputStream os = new ByteArrayOutputStream()) {
			PdfRendererBuilder builder = new PdfRendererBuilder();
			builder.withHtmlContent(html, null);
			builder.toStream(os);
			builder.run();
			return os.toByteArray();
		} catch (Exception e) {
			throw new RuntimeException("Error generando PDF", e);
		}
	}

}