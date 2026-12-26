package com.example.server.organization;

import java.util.List;

import org.springframework.stereotype.Service;

import com.example.server.common.model.dto.ResponsePage;
import com.example.server.organization.model.Organization;
import com.example.server.organization.model.dto.RequestCreateOrganization;
import com.example.server.organization.model.dto.RequestUpdateOrganization;
import com.example.server.organization.model.dto.ResponseOrganization;
import com.example.server.utils.RandomId;

@Service
public class OrganizationService {
    private final OrganizationRepository repo;

    public OrganizationService(OrganizationRepository repo) {
        this.repo = repo;
    }

    public Organization readOne(String oid) {
        return repo.selectById(oid);
    }

    public ResponsePage<ResponseOrganization> readList(int size, int page) {
        int totalRows = repo.selectCount();

        int mod = totalRows % size;
        int div = totalRows / size;
        int totalPages = mod == 0 ? div : (div + 1);

        List<Organization> rows = repo.selectLimited(size, size * page);
        List<ResponseOrganization> responseRows = rows.stream()
            .map(r -> new ResponseOrganization(
                r.getId(),
                r.getName(),
                r.getLocation(),
                r.getCreatedAt()
            ))
            .toList();

        return new ResponsePage<ResponseOrganization>(
            page,
            size,
            totalPages,
            totalRows,
            responseRows
        );
    }

    public Organization createItem(RequestCreateOrganization body) {
        String id = RandomId.get16();
        repo.insert(id, body.name(), body.location());
        return repo.selectById(id);
    }

    public Organization updateItem(String oid, RequestUpdateOrganization body) {
        if (body.name() != null || body.location() != null) {
          repo.updateById(oid, body.name(), body.location());
        }
        return repo.selectById(oid);
    }

    public void deleteItem(String oid) {
        repo.deleteById(oid);
    }
}
