package com.smartbudget.app.service;

import com.smartbudget.app.domain.Category;
import com.smartbudget.app.domain.CategoryCode;
import com.smartbudget.app.domain.Transaction;
import com.smartbudget.app.domain.TransactionKind;
import com.smartbudget.app.domain.User;
import com.smartbudget.app.dto.TransactionCreateRequest;
import com.smartbudget.app.dto.TransactionPageResponse;
import com.smartbudget.app.dto.TransactionResponse;
import com.smartbudget.app.exception.ResourceNotFoundException;
import com.smartbudget.app.repository.CategoryRepository;
import com.smartbudget.app.repository.TransactionRepository;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

@Service
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CategoryRepository categoryRepository;
    private final DefaultUserService defaultUserService;
    public TransactionService(TransactionRepository transactionRepository,
                              CategoryRepository categoryRepository,
                              DefaultUserService defaultUserService) {
        this.transactionRepository = transactionRepository;
        this.categoryRepository = categoryRepository;
        this.defaultUserService = defaultUserService;
    }

    @Transactional
    public TransactionResponse createTransaction(TransactionCreateRequest request) {
        User user = defaultUserService.getOrCreateDefaultUser();

        String categoryCode = request.categoryCode().trim().toLowerCase();

        Category category = categoryRepository.findByUserIdAndCode(user.getId(), categoryCode)
                .orElseThrow(() -> new ResourceNotFoundException("Category", categoryCode));

        if (category.isArchived()) {
            throw new IllegalArgumentException("Category is archived and cannot accept new transactions");
        }

        BigDecimal amount = request.amount().setScale(2, RoundingMode.HALF_UP);

        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setCategory(category);
        transaction.setType(request.type());
        transaction.setAmount(amount);
        transaction.setTransactionDate(request.transactionDate());
        transaction.setNotes(request.notes());

        Transaction saved = transactionRepository.save(transaction);
        return TransactionResponse.from(saved);
    }

    @Transactional(readOnly = true)
    public TransactionPageResponse getTransactions(int page,
                                                   int size,
                                                   LocalDate from,
                                                   LocalDate to,
                                                   String categoryCode) {
        User user = defaultUserService.getOrCreateDefaultUser();

        var pageable = PageRequest.of(page, size);
        String normalizedCode = categoryCode != null ? categoryCode.trim().toLowerCase() : null;
        var results = transactionRepository.findByUserAndFilters(user.getId(), from, to,
                normalizedCode == null || normalizedCode.isBlank() ? null : normalizedCode, pageable);
        var items = results.getContent().stream()
                .map(TransactionResponse::from)
                .toList();

        return new TransactionPageResponse(
                items,
                results.getTotalElements(),
                results.getTotalPages(),
                results.getNumber(),
                results.getSize()
        );
    }
}
