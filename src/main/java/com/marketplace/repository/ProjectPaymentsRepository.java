package com.marketplace.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.marketplace.entity.Project;
import com.marketplace.entity.ProjectPayments;
import com.marketplace.entity.enums.PaymentStatus;
import com.marketplace.entity.enums.TransactionType;

import jakarta.transaction.Transactional;

@Repository
public interface ProjectPaymentsRepository extends JpaRepository<ProjectPayments, Long> {

	// Find by project ID
	List<ProjectPayments> findByProjectId(Long projectId);

	// Find all payments by payer
	List<ProjectPayments> findByPayerId(Long payerId);

	// Find all payments by payee
	List<ProjectPayments> findByPayeeId(Long payeeId);

	// Find all payments by project ID and transaction_type = 'RESERVATION' or
	// 'PAYMENT'
	// List<ProjectPayments> findByProjectIdAndTransactionType(Long projectId,
	// String transactionType);

	// Elimina
	void deleteByTransactionTypeNot(String transactionType);

	Optional<ProjectPayments> findByProjectIdAndTransactionTypeAndStatus(Long projectId,
			TransactionType transactionType, PaymentStatus status);

	@Modifying
	@Transactional
	@Query("DELETE FROM ProjectPayments p WHERE p.transactionType <> :transactionType AND p.status = :status")
	void deleteByTransactionTypeNotAndStatus(TransactionType transactionType, PaymentStatus status);

	@Modifying
	@Transactional
	@Query("UPDATE ProjectPayments p SET p.status = 'COMPLETED' WHERE p.id = :id")
	int updateStatusToCompletedById(@Param("id") Long id);

	@Modifying
	@Transactional
	@Query("UPDATE ProjectPayments p SET p.status = 'COMPLETED' WHERE p.transactionReference = :transactionReference")
	int updateStatusToCompletedByTransactionReference(@Param("transactionReference") String transactionReference);

	Optional<ProjectPayments> findTopByProjectAndStatusOrderByPayDateDesc(Project project, PaymentStatus status);

}