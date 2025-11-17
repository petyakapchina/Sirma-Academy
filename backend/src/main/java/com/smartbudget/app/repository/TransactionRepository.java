package com.smartbudget.app.repository;

import com.smartbudget.app.domain.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    @Query("""
            SELECT t FROM Transaction t
            WHERE t.user.id = :userId
              AND (:from IS NULL OR t.transactionDate >= :from)
              AND (:to IS NULL OR t.transactionDate <= :to)
              AND (:categoryCode IS NULL OR t.category.code = :categoryCode)
            ORDER BY t.transactionDate DESC, t.createdAt DESC
            """)
    Page<Transaction> findByUserAndFilters(
            @Param("userId") Long userId,
            @Param("from") LocalDate from,
            @Param("to") LocalDate to,
            @Param("categoryCode") String categoryCode,
            Pageable pageable
    );
}
