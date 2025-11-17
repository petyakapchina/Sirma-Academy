package com.smartbudget.app.service;

import com.smartbudget.app.domain.Category;
import com.smartbudget.app.domain.CategoryCode;
import com.smartbudget.app.domain.TransactionKind;
import com.smartbudget.app.domain.User;
import com.smartbudget.app.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;

@Service
public class CategoryProvisioner {

    private final CategoryRepository categoryRepository;

    public CategoryProvisioner(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    @Transactional
    public void ensureDefaultsFor(User user) {
        EnumSet.allOf(CategoryCode.class).forEach(code -> {
            String slug = code.name().toLowerCase();
            categoryRepository.findByUserIdAndCode(user.getId(), slug)
                .map(existing -> {
                    boolean dirty = false;
                    if (!slug.equals(existing.getCode())) {
                        existing.setCode(slug);
                        dirty = true;
                    }
                    if (existing.isArchived()) {
                        existing.setArchived(false);
                        dirty = true;
                    }
                    String desiredName = code.label();
                    if (!desiredName.equals(existing.getName())) {
                        existing.setName(desiredName);
                        dirty = true;
                    }
                    if (dirty) {
                        return categoryRepository.save(existing);
                    }
                    return existing;
                })
                .orElseGet(() -> {
                    Category category = new Category();
                    category.setUser(user);
                    category.setCode(slug);
                    category.setName(code.label());
                    category.setType(switch (code) {
                        case FOOD, RENT, CLOTHING, TRANSPORT, HEALTH, UTILITIES, ENTERTAINMENT, OTHER -> TransactionKind.EXPENSE;
                    });
                    return categoryRepository.save(category);
                });
        });
    }
}
