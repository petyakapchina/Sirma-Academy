package com.smartbudget.app.dto;

import com.smartbudget.app.domain.Category;

public record CategoryResponse(
        String code,
        String name,
        String type,
        String color,
        boolean archived
) {
    public static CategoryResponse from(Category category) {
        return new CategoryResponse(
                category.getCode(),
                category.getName(),
                category.getType().name(),
                category.getColor(),
                category.isArchived()
        );
    }
}
