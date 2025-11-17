package com.smartbudget.app.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import com.smartbudget.app.domain.TransactionKind;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

public record TransactionCreateRequest(
        @NotBlank String categoryCode,
        @NotNull TransactionKind type,
        @NotNull @DecimalMin(value = "0.01", inclusive = true) BigDecimal amount,
        @NotNull @JsonFormat(pattern = "yyyy-MM-dd") LocalDate transactionDate,
        @Size(max = 500) String notes
) {
}
