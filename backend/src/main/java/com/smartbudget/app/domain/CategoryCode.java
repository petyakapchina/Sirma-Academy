package com.smartbudget.app.domain;

public enum CategoryCode {
    FOOD("Food & Groceries"),
    RENT("Rent & Housing"),
    CLOTHING("Clothing"),
    TRANSPORT("Transport"),
    HEALTH("Health & Wellness"),
    UTILITIES("Utilities"),
    ENTERTAINMENT("Entertainment"),
    OTHER("Other");

    private final String label;

    CategoryCode(String label) {
        this.label = label;
    }

    public String label() {
        return label;
    }
}
