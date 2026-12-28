package com.example.server.organization;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.server.ResponseStatusException;

import com.example.server.common.model.dto.ResponsePage;
import com.example.server.organization.model.Organization;
import com.example.server.organization.model.dto.RequestCreateOrganization;
import com.example.server.organization.model.dto.RequestUpdateOrganization;
import com.example.server.organization.model.dto.ResponseOrganization;
import com.example.server.user.UserService;
import com.example.server.user.model.dto.ResponseUser;

import jakarta.validation.Valid;

@Controller
@EnableMethodSecurity
@RequestMapping("/api/organization")
public class OrganizationController {
    public final OrganizationService serv;
    public final UserService userServ;

    public OrganizationController(
        OrganizationService serv,
        UserService userServ
    ) {
        this.serv = serv;
        this.userServ = userServ;
    }

    @PreAuthorize("hasAnyRole('ROOT')")
    @GetMapping("/{oid}")
    public ResponseEntity<Organization> getById(
        @PathVariable(required = true) String oid
    ) {
        return ResponseEntity.ok(serv.readOne(oid));
    }

    @PreAuthorize("hasAnyRole('ROOT')")
    @GetMapping("/list")
    public ResponseEntity<ResponsePage<ResponseOrganization>> getList(
        @RequestParam (required = true) int size,
        @RequestParam (required = true) int page
    ) {
        if (size < 1 || size > 100) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        if (page < 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }

        // TODO: including the number of farms, farmers.
        return ResponseEntity.ok(serv.readList(size, page));
    }
    
    // USER doesn't need to know if he is the admin or not,
    // the admin could know himself is the admin.
    @PreAuthorize("hasAnyRole('ROOT')")
    @GetMapping("/{oid}/admin")
    public ResponseEntity<ResponseUser> getAdmin(
        @PathVariable String oid
    ) {
        return ResponseEntity.ok(userServ.readOrganizationAdmin(oid));
    }

    @PreAuthorize("hasAnyRole('ROOT')")
    @PostMapping
    public ResponseEntity<ResponseOrganization> postOrganization(@Valid @RequestBody RequestCreateOrganization body) {
        var org = serv.createItem(body);
        var res = new ResponseOrganization(
          org.getId(),
          org.getName(),
          org.getLocation(),
          org.getCreatedAt()
        );
        return ResponseEntity.created(null).body(res);
    }

    @PreAuthorize("hasAnyRole('ROOT')")
    @PatchMapping("/{oid}")
    public ResponseEntity<ResponseOrganization> patchOrganization(
        @PathVariable String oid,
        @Valid @RequestBody RequestUpdateOrganization body
    ) {
        var org = serv.updateItem(oid, body);
        var res = new ResponseOrganization(
          org.getId(),
          org.getName(),
          org.getLocation(),
          org.getCreatedAt()
        );
        return ResponseEntity.ok(res);
    }

    @PreAuthorize("hasAnyRole('ROOT')")
    @DeleteMapping("/{oid}")
    public ResponseEntity<Void> deleteItem(@PathVariable String oid) {
        serv.deleteItem(oid);
        return ResponseEntity.noContent().build();
    }
}
