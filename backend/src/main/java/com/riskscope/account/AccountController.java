package com.riskscope.account;

import com.riskscope.account.AccountDtos.DeleteAccountRequest;
import com.riskscope.account.AccountDtos.Export;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

/** The signed-in user's own account: download or delete their data. */
@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final AccountService accountService;

    // Spring passes in the service (constructor injection)
    public AccountController(AccountService accountService) {
        this.accountService = accountService;
    }

    // All of the user's data as JSON; the app turns it into the PDF download
    @GetMapping("/export")
    public ResponseEntity<Export> export(@AuthenticationPrincipal Long userId) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"riskscope-data.json\"")
                .body(accountService.export(userId));
    }

    // Deletes profile, answers and results (the account stays)
    @DeleteMapping("/data")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteData(@AuthenticationPrincipal Long userId) {
        accountService.deleteData(userId);
    }

    // Deletes the whole account after checking the password
    @PostMapping("/delete")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAccount(@AuthenticationPrincipal Long userId, @Valid @RequestBody DeleteAccountRequest body) {
        accountService.deleteAccount(userId, body.password());
    }
}
