package com.smartbudget.app.repository;

import com.smartbudget.app.domain.Category;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CategoryRepository extends JpaRepository<Category, Long> {
    Optional<Category> findByIdAndUserId(Long id, Long userId);

    Optional<Category> findByUserIdAndCode(Long userId, String code);

    Optional<Category> findByUserIdAndNameIgnoreCase(Long userId, String name);

    List<Category> findByUserIdOrderByNameAsc(Long userId);
}
