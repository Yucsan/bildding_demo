package com.marketplace.service;

import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.file.Files;
import java.text.DecimalFormat;
import java.time.LocalDate;
import java.util.Base64;
import java.util.List;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.ClassPathResource;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.thymeleaf.context.Context;
import org.thymeleaf.spring6.SpringTemplateEngine;

import com.marketplace.config.PdfGenerator;
import com.marketplace.dto.ContactRequestDTO;
import com.marketplace.dto.InvoiceItemsDTO;
import com.marketplace.entity.BidderServiceM;
import com.marketplace.entity.Notification;
import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectPayments;
import com.marketplace.entity.ServiceM;
import com.marketplace.entity.User;
import com.marketplace.entity.UserImage;
import com.marketplace.entity.enums.NotificationType;
import com.marketplace.entity.enums.PaymentStatus;
import com.marketplace.entity.enums.TransactionType;
import com.marketplace.entity.enums.UserImageType;
import com.marketplace.entity.enums.UserRole;
import com.marketplace.exception.BusinessException;
import com.marketplace.repository.ProjectPaymentsRepository;
import com.marketplace.repository.ProjectRepository;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class EmailService {

	private final JavaMailSender mailSender;
	private final SpringTemplateEngine templateEngine;
	private final ProjectRepository projectRepository;
	private final ProjectPaymentsRepository paymentRepository;
	@Value("${app.mail.from}")
	private String from;
	@Value("${app.frontend.url}")
	private String frontendUrl;
	@Value("${app.mail.contact-to}")
	private String contactTo;

	@Async
	public void sendPasswordResetEmail(User user, String token) {
		try {
			MimeMessage mime = mailSender.createMimeMessage();
			MimeMessageHelper helper = new MimeMessageHelper(mime, true, "UTF-8");

			helper.setFrom(from);
			helper.setTo(user.getEmail());
			helper.setSubject("Recuperación de contraseña");

			String url = frontendUrl + "/reset-password?token=" + token;
			System.out.println("Enviando enlace reset-password → {}" + url);

			Context ctx = new Context();
			ctx.setVariable("userName", user.getName());
			ctx.setVariable("title", "Recuperación de contraseña");
			ctx.setVariable("message", "Has solicitado restablecer tu contraseña. Pulsa el siguiente enlace:");
			ctx.setVariable("actionUrl", url);
			ctx.setVariable("buttonText", "Restablecer contraseña");
			ctx.setVariable("showButton", true);
			ctx.setVariable("bidderCard", false);

			String html = templateEngine.process("notification", ctx);
			helper.setText(html, true);
			helper.addInline("logoCid", new ClassPathResource("static/images/logoWeb2.jpg"));

			mailSender.send(mime);
		} catch (MessagingException e) {
			throw new BusinessException("Error enviando email de recuperación de contraseña");
		}
	}

	@Async
	public void sendNotificationEmail(Notification n) {
		try {
			if (n.getRelatedId() == null) {
				MimeMessage mime = mailSender.createMimeMessage();
				MimeMessageHelper helper = new MimeMessageHelper(mime, true, "UTF-8");

				helper.setFrom(from);
				helper.setTo(n.getUser().getEmail());
				helper.setSubject(n.getTitle());

				Context ctx = new Context();
				ctx.setVariable("userName", n.getUser().getName());
				ctx.setVariable("title", n.getTitle());
				ctx.setVariable("message", n.getMessage());
				// para bienvenidas quizá simplemente la home o un dashboard
				ctx.setVariable("actionUrl", frontendUrl + "/");
				ctx.setVariable("showButton", false);

				String html = templateEngine.process("notification", ctx);
				helper.setText(html, true);
				helper.addInline("logoCid", new ClassPathResource("static/images/logoWeb2.jpg"));

				mailSender.send(mime);
				return;
			}
			String role = n.getUser().getRole().name();
			Long projectId = n.getRelatedId();
			Project p = projectRepository.findById(projectId)
					.orElseThrow(() -> new BusinessException("Proyecto no encontrado"));

			String endpoint;
			if (role.equals("BIDDER")) {
				endpoint = "/bidder/waiting-response/" + projectId + "?role=" + role;
			} else {
				endpoint = "/projects/" + projectId + "?role=" + role;
			}

			MimeMessage mime = mailSender.createMimeMessage();
			MimeMessageHelper helper = new MimeMessageHelper(mime, true, "UTF-8");

			helper.setFrom(from);
			helper.setTo(n.getUser().getEmail());
			helper.setSubject(n.getTitle());

			Context ctx = new Context();
			ctx.setVariable("userName", n.getUser().getName());
			ctx.setVariable("title", n.getTitle());
			ctx.setVariable("message", n.getMessage());
			ctx.setVariable("actionUrl", frontendUrl + endpoint);
			ctx.setVariable("buttonText", "Ver proyecto");
			boolean showButton = n.getNotificationType() != NotificationType.PROJECT_DRAFT_EXPIRED_EMAIL
					&& n.getNotificationType() != NotificationType.WELCOME_EMAIL;
			ctx.setVariable("showButton", showButton);
			ctx.setVariable("bidderCard", false);
			ctx.setVariable("clientCard", false);

			if (n.getNotificationType() == NotificationType.PROJECT_ORDERED_EMAIL && n.getRelatedId() != null) {

				User bidder = p.getSelectedBidder();
				User client = p.getClient();

				if (n.getUser().getRole() == UserRole.CLIENT) {
					ctx.setVariable("bidderCard", true);
					String companyName = bidder.getCompanyName();
					String displayName = (companyName != null && !companyName.isBlank())
							? companyName + " - " + bidder.getName()
							: bidder.getName();
					ctx.setVariable("bidderDisplayName", displayName);
					ctx.setVariable("bidderEmail", bidder.getEmail());
					ctx.setVariable("bidderPhone", bidder.getPhoneNumber());

					String avatarUrl = bidder.getImages() != null
							? bidder.getImages().stream().filter(img -> img.getImageType() == UserImageType.PROFILE)
									.map(UserImage::getImageUrl).findFirst().orElse(null)
							: null;

					if (avatarUrl != null) {
						ctx.setVariable("bidderAvatarUrl", avatarUrl);
					}
				}

				if (n.getUser().getRole() == UserRole.BIDDER) {
					ctx.setVariable("clientCard", true);
					ctx.setVariable("clientName", client.getName());
					ctx.setVariable("clientEmail", client.getEmail());
					ctx.setVariable("clientPhone", client.getPhoneNumber());

					String avatarUrl = client.getImages() != null
							? client.getImages().stream().filter(img -> img.getImageType() == UserImageType.PROFILE)
									.map(UserImage::getImageUrl).findFirst().orElse(null)
							: null;

					if (avatarUrl != null) {
						ctx.setVariable("clientAvatarUrl", avatarUrl);
					}
				}
			}

			if (n.getNotificationType() == NotificationType.PROJECT_IN_PROGRESS_EMAIL
					|| n.getNotificationType() == NotificationType.PROJECT_ORDERED_EMAIL && n.getRelatedId() != null
							&& n.getUser().getRole() == UserRole.CLIENT) {
				ctx.setVariable("clientName", p.getClient().getName());
				ctx.setVariable("clientEmail", p.getClient().getEmail());
				ctx.setVariable("clientPhone", p.getClient().getPhoneNumber());
				ctx.setVariable("clientAddress", p.getClient().getAddress() + ", " + p.getClient().getCity());
				ctx.setVariable("clientNif", p.getClient().getNif());

				String companyName = p.getSelectedBidder().getCompanyName();
				String displayName = (companyName != null && !companyName.isBlank())
						? companyName + " - " + p.getSelectedBidder().getName()
						: p.getSelectedBidder().getName();
				ctx.setVariable("bidderName", displayName);
				ctx.setVariable("bidderEmail", p.getSelectedBidder().getEmail());
				ctx.setVariable("bidderNif", p.getSelectedBidder().getNif());
				ctx.setVariable("bidderAddress",
						p.getSelectedBidder().getAddress() + ", " + p.getSelectedBidder().getCity());

				List<InvoiceItemsDTO> serviceDTOs = p.getServices().stream().map(ps -> {
					ServiceM service = ps.getService();
					String name = service.getName();
					BigDecimal quantity = ps.getMeasurement();
					String unit = service.getMeasurement_unit();

					User bidder = p.getSelectedBidder();
					BigDecimal unitPrice = service.getBidderServices().stream()
							.filter(bs -> bs.getBidder().equals(bidder)).map(BidderServiceM::getPrice).findFirst()
							.orElse(BigDecimal.ZERO);

					BigDecimal subtotal = unitPrice.multiply(quantity);
					DecimalFormat df = new DecimalFormat("#0.00");

					return new InvoiceItemsDTO(name, quantity.stripTrailingZeros().toPlainString(), unit,
							df.format(unitPrice) + " €", df.format(subtotal) + " €");
				}).toList();

				ctx.setVariable("project", p);
				ctx.setVariable("projectServices", serviceDTOs);

				BigDecimal total = Optional.ofNullable(p.getTotalPrice()).orElse(BigDecimal.ZERO);
				BigDecimal totalWithTax = Optional.ofNullable(p.getTotalPriceWithTaxes()).orElse(BigDecimal.ZERO);

				BigDecimal tax = totalWithTax.subtract(total);
				BigDecimal ivaPercentage = BigDecimal.ZERO;

				if (total.compareTo(BigDecimal.ZERO) > 0) {
					ivaPercentage = tax.divide(total, 4, RoundingMode.HALF_UP).multiply(new BigDecimal("100"))
							.setScale(0, RoundingMode.HALF_UP);
				}

				ctx.setVariable("ivaPercentage", ivaPercentage.toPlainString());

				Optional<ProjectPayments> lastCompletedPayment = paymentRepository
						.findTopByProjectAndStatusOrderByPayDateDesc(p, PaymentStatus.COMPLETED);

				String paymentType = lastCompletedPayment.map(ProjectPayments::getTransactionType)
						.map(TransactionType::name).orElse("DESCONOCIDO");

				PdfGenerator generator = new PdfGenerator();
				ClassPathResource imgFile = new ClassPathResource("static/images/logoWeb2.jpg");
				byte[] logoBytes = Files.readAllBytes(imgFile.getFile().toPath());
				String logoBase64 = Base64.getEncoder().encodeToString(logoBytes);

				byte[] pdfBytes = generator.generateInvoicePdf("INV-" + p.getId(), LocalDate.now().toString(),
						p.getClient().getName(), p.getClient().getEmail(),
						p.getClient().getAddress() + ", " + p.getClient().getCity(), p.getClient().getNif(),
						displayName, p.getSelectedBidder().getEmail(),
						p.getSelectedBidder().getAddress() + ", " + p.getSelectedBidder().getCity(),
						p.getSelectedBidder().getNif(), logoBase64, serviceDTOs, total.toPlainString(),
						tax.toPlainString(), totalWithTax.toPlainString(), paymentType, ivaPercentage.toPlainString());

				helper.addAttachment("Factura-Bildding-" + p.getId() + ".pdf", new ByteArrayResource(pdfBytes));
			}

			String html = templateEngine.process("notification", ctx);
			helper.setText(html, true);
			helper.addInline("logoCid", new ClassPathResource("static/images/logoWeb2.jpg"));

			mailSender.send(mime);
		} catch (MessagingException e) {
			throw new BusinessException("Error enviando notificación");
		} catch (IOException e) {
			e.printStackTrace();
		}
	}

	@Async
	public void sendContactForm(ContactRequestDTO req) {
		try {
			MimeMessage mime = mailSender.createMimeMessage();
			MimeMessageHelper helper = new MimeMessageHelper(mime, true, "UTF-8");

			helper.setFrom(from);
			helper.setTo(contactTo);
			helper.setSubject("Nuevo mensaje de contacto: " + req.getNombre());

			Context ctx = new Context();
			ctx.setVariable("nombre", req.getNombre());
			ctx.setVariable("email", req.getEmail());
			ctx.setVariable("telefono", req.getTelefono());
			ctx.setVariable("mensaje", req.getMensaje());
			String html = templateEngine.process("contact-form", ctx);

			helper.setText(html, true);

			mailSender.send(mime);
		} catch (MessagingException ex) {
			throw new RuntimeException("Error enviando formulario de contacto", ex);
		}
	}

}
