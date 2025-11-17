package com.smartbudget.app.dto;

import java.util.List;

public record TransactionPageResponse(
        List<TransactionResponse> items,
        long totalElements,
        int totalPages,
        int page,
        int size
) {
}
