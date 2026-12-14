package com.example.server.organization;

import java.util.List;

import org.apache.ibatis.annotations.Insert;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import com.example.server.organization.model.Organization;

@Mapper
public interface OrganizationRepository {
    @Select("SELECT id, name, location, created_at FROM organizations WHERE id = #{id} AND deleted_at IS NULL")
    Organization selectById(String id);

    @Select("SELECT id, name, location, created_at FROM organizations WHERE deleted_at IS NULL")
    List<Organization> selectAll();

    // Used for the organization pagination requests.
    // This is for the rows.
    @Select("""
        SELECT id, name, location, created_at
        FROM organizations
        WHERE deleted_at IS NULL
        ORDER BY created_at DESC
        LIMIT #{limit} OFFSET #{offset}
    """)
    List<Organization> selectByPageAndSize(int offset, int limit);

    // And this is for the count of the total rows.
    // Calculate the pages in service layer.
    @Select("SELECT count(*) FROM organizations WHERE deleted_at IS NULL")
    int selectCount();

    @Insert("INSERT INTO organizations (id, name, location) VALUES (#{id}, #{name}, #{location})")
    int insert(String id, String name, String location);

    @Update("""
        <script>
        UPDATE organizations
        <set>
          <if test="name != null">name = #{name},</if>
          <if test="location != null">location = #{location}</if>
        </set>
        WHERE id = #{id}
        </script>
        """)
    int updateById(String id, String name, String location);

    @Update("UPDATE organizations SET deleted_at = NOW() WHERE id = #{id}")
    int deleteById(String id);
}
