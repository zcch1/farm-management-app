package com.example.server.organization;

import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;

import com.example.server.common.model.dto.ResponsePage;
import com.example.server.organization.model.dto.RequestCreateOrganization;
import com.example.server.organization.model.dto.RequestUpdateOrganization;
import com.example.server.organization.model.dto.ResponseOrganization;

import jakarta.validation.Valid;

// TODO: allow ROOT to operate the organizations only.
// Remember to update the access control!
@Controller
@RequestMapping("/api/organization")
public class OrganizationController {
    public final OrganizationService serv;

    public OrganizationController(OrganizationService serv) {
        this.serv = serv;
    }

    @GetMapping("/list")
    public ResponseEntity<ResponsePage<ResponseOrganization>> getList(
        @RequestParam (required = true) int size,
        @RequestParam (required = true) int page
    ) {
        // TODO: including the number of farms, farmers.
        return ResponseEntity.ok(serv.readList(size, page));
    }

    @PostMapping
    public ResponseEntity<ResponseOrganization> postItem(@Valid @RequestBody RequestCreateOrganization body) {
        var org = serv.createItem(body);
        var res = new ResponseOrganization(
          org.getId(),
          org.getName(),
          org.getLocation(),
          org.getCreatedAt()
        );
        return ResponseEntity.created(null).body(res);
    }

    @PatchMapping("/{oid}")
    public ResponseEntity<ResponseOrganization> patchItem(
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

    @DeleteMapping("/{oid}")
    public ResponseEntity<Void> deleteItem(@PathVariable String oid) {
        serv.deleteItem(oid);
        return ResponseEntity.noContent().build();
    }
}
