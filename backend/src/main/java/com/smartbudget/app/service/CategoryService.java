package com.smartbudget.app.service;

import com.smartbudget.app.domain.Category;
import com.smartbudget.app.domain.TransactionKind;
import com.smartbudget.app.dto.CategoryCreateRequest;
import com.smartbudget.app.dto.CategoryResponse;
import com.smartbudget.app.repository.CategoryRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final DefaultUserService defaultUserService;

    public CategoryService(CategoryRepository categoryRepository, DefaultUserService defaultUserService) {
        this.categoryRepository = categoryRepository;
        this.defaultUserService = defaultUserService;
    }

    @Transactional(readOnly = true)
    public List<CategoryResponse> listCategories() {
        var user = defaultUserService.getOrCreateDefaultUser();
        return categoryRepository.findByUserIdOrderByNameAsc(user.getId()).stream()
                .filter(category -> !category.isArchived())
                .map(CategoryResponse::from)
                .toList();
    }

    @Transactional
    public CategoryResponse createCategory(CategoryCreateRequest request) {
        var user = defaultUserService.getOrCreateDefaultUser();
        String trimmedName = request.name().trim();
        TransactionKind kind = TransactionKind.valueOf(request.type());
        String color = request.color() != null ? request.color().trim() : null;

        Optional<Category> existingByName = categoryRepository.findByUserIdAndNameIgnoreCase(user.getId(), trimmedName);
        if (existingByName.isPresent()) {
            Category category = existingByName.get();
            category.setArchived(false);
            category.setType(kind);
            category.setColor(color);
            category.setName(trimmedName);
            return CategoryResponse.from(categoryRepository.save(category));
        }

        String slug = generateUniqueSlug(user.getId(), trimmedName);
        Category category = new Category();
        category.setUser(user);
        category.setCode(slug);
        category.setName(trimmedName);
        category.setType(kind);
        category.setColor(color);
        category.setArchived(false);
        return CategoryResponse.from(categoryRepository.save(category));
    }

    private String generateUniqueSlug(Long userId, String name) {
        String baseSlug = slugify(name);
        String candidate = baseSlug;
        int counter = 1;
        while (categoryRepository.findByUserIdAndCode(userId, candidate).isPresent()) {
            candidate = baseSlug + "-" + counter++;
        }
        return candidate;
    }

    private String slugify(String input) {
        String normalized = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "");
        String slug = normalized.toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");
        return slug.isEmpty() ? "category" : slug;
    }
}
