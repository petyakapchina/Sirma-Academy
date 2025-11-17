package com.smartbudget.app.service;

import com.smartbudget.app.domain.Category;
import com.smartbudget.app.domain.CategoryCode;
import com.smartbudget.app.domain.Transaction;
import com.smartbudget.app.domain.TransactionKind;
import com.smartbudget.app.dto.TransactionCreateRequest;
import com.smartbudget.app.dto.TransactionResponse;
import com.smartbudget.app.exception.ResourceNotFoundException;
import com.smartbudget.app.repository.CategoryRepository;
import com.smartbudget.app.repository.TransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
@Import({TransactionService.class, DefaultUserService.class, CategoryProvisioner.class})
@ActiveProfiles("test")
class TransactionServiceTest {

    @Autowired
    private TransactionService transactionService;

    @Autowired
    private DefaultUserService defaultUserService;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @BeforeEach
    void setUp() {
        // Ensure default user and categories exist before each test
        defaultUserService.getOrCreateDefaultUser();
    }

    @Test
    void createTransactionPersistsAndReturnsResponse() {
        Category groceries = getCategory(CategoryCode.FOOD);

        TransactionCreateRequest request = new TransactionCreateRequest(
                CategoryCode.FOOD,
                TransactionKind.EXPENSE,
                new BigDecimal("123.456"),
                LocalDate.of(2024, 1, 15),
                "Weekly grocery run"
        );

        TransactionResponse response = transactionService.createTransaction(request);

        assertThat(response.id()).isNotNull();
        assertThat(response.categoryCode()).isEqualTo(CategoryCode.FOOD);
        assertThat(response.categoryName()).isEqualTo(groceries.getName());
        assertThat(response.amount()).isEqualByComparingTo("123.46");
        assertThat(response.transactionDate()).isEqualTo(LocalDate.of(2024, 1, 15));
        assertThat(transactionRepository.count()).isEqualTo(1);
    }

    @Test
    void createTransactionReactivatesArchivedCategory() {
        TransactionCreateRequest request = new TransactionCreateRequest(
                CategoryCode.OTHER,
                TransactionKind.EXPENSE,
                new BigDecimal("10.00"),
                LocalDate.now(),
                null
        );

        Category category = getCategory(CategoryCode.OTHER);
        category.setArchived(true);
        categoryRepository.save(category);

        TransactionResponse response = transactionService.createTransaction(request);

        assertThat(response.categoryCode()).isEqualTo(CategoryCode.OTHER);
        assertThat(getCategory(CategoryCode.OTHER).isArchived()).isFalse();
    }

    @Test
    void getTransactionsReturnsPagedResults() {
        var user = defaultUserService.getOrCreateDefaultUser();
        Category food = getCategory(CategoryCode.FOOD);
        Category rent = getCategory(CategoryCode.RENT);

        transactionRepository.save(newTransaction(user, food, new BigDecimal("45.00"), LocalDate.of(2024, 2, 1)));
        transactionRepository.save(newTransaction(user, food, new BigDecimal("30.00"), LocalDate.of(2024, 2, 10)));
        transactionRepository.save(newTransaction(user, rent, new BigDecimal("850.00"), LocalDate.of(2024, 2, 15)));

        var pageResponse = transactionService.getTransactions(
                0,
                10,
                LocalDate.of(2024, 2, 1),
                LocalDate.of(2024, 2, 28),
                null
        );

        assertThat(pageResponse.totalElements()).isEqualTo(3);
        assertThat(pageResponse.items()).hasSize(3);
        assertThat(pageResponse.items().getFirst().categoryCode()).isEqualTo(CategoryCode.RENT);
    }

    private Category getCategory(CategoryCode code) {
        var user = defaultUserService.getOrCreateDefaultUser();
        return categoryRepository.findByUserIdAndCode(user.getId(), code)
                .orElseThrow(() -> new ResourceNotFoundException("Category", code));
    }

    private Transaction newTransaction(com.smartbudget.app.domain.User user,
                                       Category category,
                                       BigDecimal amount,
                                       LocalDate date) {
        Transaction transaction = new Transaction();
        transaction.setUser(user);
        transaction.setCategory(category);
        transaction.setType(TransactionKind.EXPENSE);
        transaction.setAmount(amount);
        transaction.setTransactionDate(date);
        transaction.setNotes(null);
        return transaction;
    }
}
