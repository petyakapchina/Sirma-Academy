package com.smartbudget.app.dto;

import com.smartbudget.app.domain.Transaction;
import com.smartbudget.app.domain.TransactionKind;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;

public record TransactionResponse(
        Long id,
        TransactionKind type,
        BigDecimal amount,
        LocalDate transactionDate,
        String notes,
        String categoryCode,
        String categoryName,
        Long userId,
        Instant createdAt,
        Instant updatedAt
) {
    public static TransactionResponse from(Transaction transaction) {
        return new TransactionResponse(
                transaction.getId(),
                transaction.getType(),
                transaction.getAmount(),
                transaction.getTransactionDate(),
                transaction.getNotes(),
                transaction.getCategory().getCode(),
                transaction.getCategory().getName(),
                transaction.getUser().getId(),
                transaction.getCreatedAt(),
                transaction.getUpdatedAt()
        );
    }
}
