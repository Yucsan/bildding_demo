package com.marketplace.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.marketplace.dto.BidderNotificationRespDTO;
import com.marketplace.entity.Notification;
import com.marketplace.entity.Project;
import com.marketplace.entity.User;
import com.marketplace.entity.enums.NotificationType;
import com.marketplace.entity.enums.ProjectStatus;
import com.marketplace.mapper.NotificationMapper;
import com.marketplace.notification.NotificationCreatedEvent;
import com.marketplace.repository.NotificationRepository;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class NotificationService {
	private final NotificationRepository repo;
	private final ApplicationEventPublisher events;
	private final NotificationMapper notificationMapper;

	/** Persiste la notificación y publica evento para envío de e-mail */
	public void create(Notification n) {
		n.setTemplate("notification");
		repo.save(n);
		events.publishEvent(new NotificationCreatedEvent(this, n));
	}

	// Correo USUARIO bienvenida
	public void createWelcome(User user) {
		Notification n = new Notification();
		n.setUser(user);
		n.setNotificationType(NotificationType.WELCOME_EMAIL);
		n.setRelatedId(null);

		String role = user.getRole().name();

		if ("CLIENT".equals(role)) {
			n.setTitle("¡Bienvenido a Bildding!");
			n.setMessage(String.format(
					"Hola %s, gracias por unirte a Bildding. Ya puedes crear proyectos y recibir propuestas de profesionales para hacerlos realidad.",
					user.getName()));
		} else if ("BIDDER".equals(role)) {
			n.setTitle("¡Bienvenido a Bildding, profesional!");
			n.setMessage(String.format(
					"Hola %s, ya formas parte de Bildding. Accede a proyectos, envía tus propuestas y consigue nuevos clientes.",
					user.getName()));
		}
		create(n);
	}

	// Correo CLIENT recordatorio de proyecto en DRAFT
	public void createDraftReminder(Project p, long days) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Recordatorio: proyecto en borrador");
		n.setMessage(String.format("Tu proyecto “%s” lleva %d días en borrador. ¡No lo olvides!", p.getTitle(), days));
		n.setNotificationType(NotificationType.PROJECT_DRAFT_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENT proyecto eliminado por inactividad
	public void createDraftExpired(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Proyecto borrado por inactividad");
		n.setMessage(String.format("Tu proyecto “%s” ha sido eliminado tras 90 días sin finalizar.", p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_DRAFT_EXPIRED_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo BIDDER al asignarle una nueva solicitud de proyecto
	public void createForBidderAssignment(Project p) {
		Notification n = new Notification();
		n.setUser(p.getSelectedBidder());
		n.setTitle("Nueva solicitud de proyecto");
		n.setMessage(String.format(
				"Tienes una nueva solicitud para el proyecto “%s”. Consulta los detalles y responde cuanto antes.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_PENDING_BIDDER_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo BIDDER proyecto con respuesta pendiente PENDING_BIDDER
	public void createBidderReminder(Project p, long days) {
		Notification n = new Notification();
		n.setUser(p.getSelectedBidder());
		n.setTitle("Recordatorio: respuesta pendiente");
		n.setMessage(String.format("Han pasado %d días desde que solicitamos tu respuesta para el proyecto “%s”.", days,
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_PENDING_BIDDER_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE notificación inicial al pasar a PENDING_BIDDER
	public void createForClientBidRequest(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Tu proyecto está esperando respuesta");
		n.setMessage(String.format(
				"¡Enhorabuena! Tu proyecto “%s” ha sido enviado correctamente al bidder. Te avisaremos cuando conteste.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_PENDING_BIDDER_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE proyecto a DRAFT por falta de respuesta de BIDDER
	public void createNoResponseClient(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Sin respuesta de bidders");
		n.setMessage(
				String.format("Ningún bidder respondió en 10 días. Tu proyecto “%s” vuelve a borrador.", p.getTitle()));
		n.setNotificationType(NotificationType.PENDING_BIDDER_NO_RESPONSE_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE notificación inicial al pasar a PENDING_CLIENT
	public void createClientMoreInformation(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Bidder solicita más información");
		n.setMessage(String.format(
				"El bidder asignado a tu proyecto “%s” solicita más información . Accede a tu proyecto y aporta la información solicitada.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_PENDING_CLIENT_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo BIDDER notificación cliente aporta info al pasar a PENDING_BIDDER de
	// nuevo
	public void createBidderReceiveInfo(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("El cliente ha aportado más información");
		n.setMessage(String.format(
				"El cliente ha aportado más información sobre el proyecto “%s”. Accede al proyecto y verifica la información aportada.",
				p.getTitle()));
		n.setNotificationType(NotificationType.MOREINFO_TEXT_RESPONSE_CLIENT);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE proyecto pendiente de añadir mas info PENDING_CLIENT
	public void createClientMoreInformationReminder(Project p, long days) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Recordatorio: Aportar más información");
		n.setMessage(String.format(
				"Han pasado %d días desde que el bidder solicitó más información sobre el proyecto “%s”. Recuerda aportar más información.",
				days, p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_PENDING_CLIENT_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE proyecto sin aportar info en PENDING_CLIENT pasa a DRAFT
	public void createClientMoreInformationExpired(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Proyecto expirado");
		n.setMessage(String.format(
				"Tu proyecto “%s” ha expirado tras 30 días sin aportar la información solicitada y vuelve a borrador.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PENDING_CLIENT_EXPIRED_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE notificación inicial al pasar a PENDING_PAYMENT
	public void createForPendingPayment(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Reserva y pago pendientes");
		n.setMessage(String.format("Tu proyecto “%s” ha sido aceptado. Ahora debes reservar y pagar para continuar.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_PENDING_PAYMENT_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE proyecto pendiente de reservar y pagar PENDING_PAYMENT
	public void createClientPaymentReminder(Project p, long days) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Recordatorio: reserva y pago pendientes");
		n.setMessage(String.format(
				"Han pasado %d días desde que solicitamos la reserva para “%s”. Recuerda reservar y pagar.", days,
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_PENDING_PAYMENT_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE proyecto sin reservar en PENDING_PAYMENT pasa a DRAFT
	public void createClientExpired(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Proyecto expirado");
		n.setMessage(String.format("Tu proyecto “%s” ha expirado tras 30 días sin reservarse y vuelve a borrador.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PENDING_PAYMENT_EXPIRED_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo BIDDER proyecto sin reservar por parte del cliente
	public void createNoReservationToBidder(Project p) {
		Notification n = new Notification();
		n.setUser(p.getSelectedBidder());
		n.setTitle("Proyecto no reservado");
		n.setMessage(String.format("El cliente no ha reservado ni pagado el servicio para el proyecto “%s” en 30 días. "
				+ "El proyecto ya no está en tu cola de trabajo.", p.getTitle()));
		n.setNotificationType(NotificationType.PENDING_CLIENT_NO_RESPONSE_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE notificación al pasar a ORDERED
	public void createClientOrdered(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Tu proyecto ha sido reservado");
		n.setMessage(String.format(
				"Tu proyecto <strong>“%s”</strong> ha sido reservado con éxito. A continuación, te facilitamos los datos de contacto del profesional asignado y el justificante de pago. En breve, el profesional se pondrá en contacto contigo",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_ORDERED_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo BIDDER notificación al pasar a ORDERED
	public void createBidderOrdered(Project p) {
		Notification n = new Notification();
		n.setUser(p.getSelectedBidder());
		n.setTitle("Proyecto reservado");
		n.setMessage(String.format(
				"El proyecto <strong>“%s”</strong> ha sido reservado con éxito. Hemos enviado tus datos de contacto al cliente para concretar la fecha de inicio y duración. A continuación, te facilitamos los datos de contacto del cliente.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_ORDERED_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE notificación al pasar a IN_PROGRESS
	public void createClientInProgress(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("Tu proyecto está en proceso");
		n.setMessage(String.format(
				"Tu proyecto <strong>“%s”</strong> esta en proceso. A continuación, te facilitamos la fecha de comienzo y el justificante de pago.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_IN_PROGRESS_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo BIDDER notificación al pasar a IN_PROGRESS
	public void createBidderInProgress(Project p) {
		Notification n = new Notification();
		n.setUser(p.getSelectedBidder());
		n.setTitle("Proyecto en proceso");
		n.setMessage(String.format(
				"El proyecto <strong>“%s”</strong> esta en proceso. A continuación, te facilitamos la fecha de comienzo y el justificante de pago.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_IN_PROGRESS_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo CLIENTE notificación al pasar a COMPLETED
	public void createClientCompleted(Project p) {
		Notification n = new Notification();
		n.setUser(p.getClient());
		n.setTitle("¡Tu proyecto ha sido completado con éxito!");
		n.setMessage(String.format(
				"Nos alegra informarte que tu proyecto <strong>“%s”</strong> ha sido finalizado satisfactoriamente. Gracias por confiar en Bildding y en el profesional asignado. <br/><br/>"
						+ "Puedes encontrar a continuación el justificante de finalización y los detalles del servicio completado.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_COMPLETED_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo BIDDER notificación al pasar a COMPLETED
	public void createBidderCompleted(Project p) {
		Notification n = new Notification();
		n.setUser(p.getSelectedBidder());
		n.setTitle("¡Has completado un proyecto!");
		n.setMessage(String.format(
				"¡Enhorabuena! Has marcado como completado el proyecto <strong>“%s”</strong>. <br/><br/>"
						+ "Gracias por tu profesionalidad y compromiso. El cliente ha sido notificado y puede valorar tu trabajo próximamente. Puedes consultar el justificante de finalización desde tu panel.",
				p.getTitle()));
		n.setNotificationType(NotificationType.PROJECT_COMPLETED_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	public void createBidderRequestInfo(Project project, String message) {
		Notification notification = new Notification();
		notification.setUser(project.getClient());
		notification.setNotificationType(NotificationType.MOREINFO_TEXT_RESPONSE_BIDDER);
		notification.setMessage(message);
		notification.setTitle("Solicitud de información del profesional");
		notification.setTemplate("NONE");
		notification.setRelatedId(project.getId());
		notification.setRead(false);
		notification.setCreatedAt(LocalDateTime.now());

		create(notification);
	}

	public void createClientResponseToBidder(Project project, String message) {
		Notification notification = new Notification();
		notification.setUser(project.getSelectedBidder()); // El bidder es quien recibe la respuesta
		notification.setNotificationType(NotificationType.MOREINFO_TEXT_RESPONSE_CLIENT);
		notification.setTitle("Respuesta del cliente a tu solicitud");
		notification.setMessage(message);
		notification.setRelatedId(project.getId());
		notification.setTemplate("client_response_info");

		create(notification);
	}

	// Correo CLIENTE notificación al pasar a CANCELLED
	public void createClientCancelled(Project p, ProjectStatus previousStatus) {
		Notification n = new Notification();
		n.setUser(p.getClient());

		boolean cancelledByClient = previousStatus == ProjectStatus.PENDING_CLIENT
				|| previousStatus == ProjectStatus.PENDING_PAYMENT;

		if (cancelledByClient) {
			n.setTitle("Has cancelado tu proyecto");
			n.setMessage(String.format(
					"Has cancelado el proyecto <strong>“%s”</strong>. Si lo deseas, puedes clonar este proyecto o crear uno nuevo para volver a contactar con profesionales. <br/><br/>"
							+ "Gracias por confiar en Bildding. Estamos aquí para ayudarte cuando lo necesites.",
					p.getTitle()));
		} else {
			n.setTitle("Tu proyecto ha sido cancelado");
			n.setMessage(String.format(
					"El proyecto <strong>“%s”</strong> ha sido cancelado porque el profesional no completó los siguientes pasos. <br/><br/>"
							+ "Puedes clonar el proyecto o crear uno nuevo desde tu panel para continuar con otros profesionales.",
					p.getTitle()));
		}

		n.setNotificationType(NotificationType.PROJECT_CANCELLED_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// Correo BIDDER notificación al pasar a CANCELLED
	public void createBidderCancelled(Project p, ProjectStatus previousStatus) {
		Notification n = new Notification();
		n.setUser(p.getSelectedBidder());

		boolean cancelledByClient = previousStatus == ProjectStatus.PENDING_CLIENT
				|| previousStatus == ProjectStatus.PENDING_PAYMENT;

		if (cancelledByClient) {
			n.setTitle("Un cliente ha cancelado su proyecto");
			n.setMessage(String.format(
					"El cliente ha cancelado el proyecto <strong>“%s”</strong> antes de completar los siguientes pasos. <br/><br/>"
							+ "Si estás interesado en nuevos proyectos, recuerda mantener tu perfil actualizado para recibir nuevas oportunidades.",
					p.getTitle()));
		} else {
			n.setTitle("Has cancelado un proyecto");
			n.setMessage(String.format(
					"El proyecto <strong>“%s”</strong> ha sido cancelado porque no se completaron los pasos requeridos por tu parte. <br/><br/>"
							+ "Si necesitas ayuda o ha sido un error, no dudes en contactar con el equipo de Bildding.",
					p.getTitle()));
		}

		n.setNotificationType(NotificationType.PROJECT_CANCELLED_EMAIL);
		n.setRelatedId(p.getId());
		create(n);
	}

	// incrementos y texto respuesta del bidder PENDING_BIDDER Acepta Proyecto
	// persistimos los datos en mensaje
	public void createIncrementPriceResponse(Project project, String message) {
		Notification notification = new Notification();
		notification.setUser(project.getSelectedBidder());
		notification.setNotificationType(NotificationType.INCREMENT_PRICE_RESPONSE);
		notification.setTitle("Respuesta del profesional con nuevo presupuesto");
		notification.setMessage(message);
		notification.setRelatedId(project.getId());
		notification.setTemplate("project_increment_response");

		create(notification); // Usa el método genérico que ya publica evento
	}

	public Optional<Notification> getIncrementPriceResponseForProject(Long projectId) {
		return repo.findFirstByNotificationTypeAndRelatedIdOrderByCreatedAtDesc(
				NotificationType.INCREMENT_PRICE_RESPONSE, projectId);
	}

	public List<BidderNotificationRespDTO> getByProjectAndUser(Long projectId, Long userId) {
		List<Notification> notifs = repo.findByRelatedIdAndUserId(projectId, userId);
		return notifs.stream().map(notificationMapper::toBidderNotificationDTO).toList();
	}

}