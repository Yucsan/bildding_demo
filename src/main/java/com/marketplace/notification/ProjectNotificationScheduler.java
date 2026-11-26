package com.marketplace.notification;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.marketplace.entity.enums.ProjectStatus;
import com.marketplace.repository.ProjectRepository;
import com.marketplace.service.NotificationService;
import com.marketplace.service.ProjectManagementService;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class ProjectNotificationScheduler {

	private final ProjectRepository projectRepo;
	private final ProjectManagementService projectService;
	private final NotificationService notificationService;

	@Value("${project.status.draft.reminder-interval-days}")
	private int draftReminderInterval;
	@Value("${project.status.draft.expiration-days}")
	private int draftExpirationDays;

	@Value("${project.status.pending-bidder.reminder-interval-days}")
	private int bidderReminderInterval;
	@Value("${project.status.pending-bidder.max-days}")
	private int bidderMaxDays;

	@Value("${project.status.pending-payment.reminder-interval-days}")
	private int paymentReminderInterval;
	@Value("${project.status.pending-payment.max-days}")
	private int paymentMaxDays;

	@Value("${project.status.pending-client.reminder-interval-days}")
	private int clientReminderInterval;
	@Value("${project.status.pending-client.max-days}")
	private int clientMaxDays;

	/**
	 * Corre una vez al día (por ejemplo a las 2 AM) y aplica todas las reglas:
	 */
	@Scheduled(cron = "${scheduling.daily-notifications.cron}", zone = "${scheduling.daily-notifications.zone}")
	@Transactional
	public void dailyNotifications() {
		LocalDateTime now = LocalDateTime.now();

		projectRepo.findAll().stream().filter(p -> p.getLastDateStatusChange() != null).forEach(p -> {
			long days = ChronoUnit.DAYS.between(p.getLastDateStatusChange(), now);
			switch (p.getStatus()) {
			case DRAFT:
				if (days > 0 && days % draftReminderInterval == 0 && days < draftExpirationDays) {
					notificationService.createDraftReminder(p, days);
				} else if (days >= draftExpirationDays) {
					projectService.deleteProject(p.getId());
					notificationService.createDraftExpired(p);
				}
				break;
			case PENDING_BIDDER:
				if (days > 0 && days % bidderReminderInterval == 0 && days < bidderMaxDays) {
					notificationService.createBidderReminder(p, days);
				} else if (days >= bidderMaxDays) {
					projectService.changeState(p.getId(), ProjectStatus.DRAFT, p.getStatus());
					notificationService.createNoResponseClient(p);
				}
				break;
			case PENDING_PAYMENT:
				if (days > 0 && days % paymentReminderInterval == 0 && days < paymentMaxDays) {
					notificationService.createClientPaymentReminder(p, days);
				} else if (days >= paymentMaxDays) {
					projectService.changeState(p.getId(), ProjectStatus.DRAFT, p.getStatus());
					notificationService.createClientExpired(p);
					notificationService.createNoReservationToBidder(p);
				}
				break;
			case PENDING_CLIENT:
				if (days > 0 && days % clientReminderInterval == 0 && days < clientMaxDays) {
					notificationService.createClientPaymentReminder(p, days);
				} else if (days >= clientMaxDays) {
					projectService.changeState(p.getId(), ProjectStatus.DRAFT, p.getStatus());
					notificationService.createClientMoreInformationExpired(p);
				}
				break;
			default:
				// otros estados si los hubiera
			}
		});

		log.info("✔️ Chequeo diario de notificaciones completado.");
	}

}
