package com.example.server.user;

import java.util.List;

import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import com.example.server.user.model.User;
import com.example.server.user.model.dto.ResponseUser;

@Mapper
public interface UserRepository {
    @Select("SELECT count(*) FROM users WHERE organization_id = #{oid} AND deleted_at IS NULL AND role != 'ADMIN'")
    int selectCountByOrganizationId(String oid);

    @Select("""
        INSERT INTO users (
            id, organization_id, email, password, name
        )
        SELECT
            #{id}, #{organizationId}, #{email}, #{password}, #{name}
        ON CONFLICT (email) WHERE deleted_at IS NULL DO NOTHING
        RETURNING id
    """)
    String insert(User u);

    @Select("SELECT id, organization_id, email, password, name, role, created_at FROM users WHERE id = #{id} AND deleted_at IS NULL")
    ResponseUser selectById(String id);

    @Select("""
        SELECT id, organization_id, email, name, role, created_at
        FROM users
        WHERE organization_id = #{oid} AND deleted_at IS NULL AND role != 'ADMIN'
        ORDER BY created_at DESC
        LIMIT #{limit} OFFSET #{offset}
    """)
    List<ResponseUser> selectLimitedByOrganizationId(
        String oid,
        int limit,
        int offset
    );

    @Select("SELECT id, organization_id, email, password, name, role, created_at, deleted_at FROM users WHERE email = #{email} AND deleted_at IS NULL")
    User selectByEmail(String email);

    @Select("""
        SELECT id, organization_id, email, password, name, role, created_at FROM users 
        WHERE organization_id = #{oid} AND deleted_at IS NULL AND role = 'ADMIN'::user_role
    """)
    ResponseUser selectAdminByOrganizationId(String oid);

    @Select("SELECT password FROM users WHERE id = #{id} AND deleted_at IS NULL")
    String selectPasswordById(String id);

    @Update("""
        <script>
        UPDATE users
        <set>
            <if test="email != null">email = #{email},</if>
            <if test="name != null">name = #{name},</if>
            <if test="role != null">role = #{role}::user_role</if>
        </set>
        WHERE id = #{id} AND deleted_at IS NULL
        </script>
    """)
    int updateById(User user);

    @Select("""
        UPDATE users SET organization_id = #{oid}
        WHERE id = #{uid}
            AND deleted_at IS NULL
            AND EXISTS (
                SELECT 1 FROM organizations WHERE id = #{oid} AND deleted_at IS NULL
            )
        RETURNING id, organization_id, email, name, role, created_at
    """)
    ResponseUser updateOrganizationById(String uid, String oid);

    @Update("UPDATE users SET password = #{password} WHERE id = #{id} AND deleted_at IS NULL")
    int updatePasswordById(String id, String password);

    @Update("UPDATE users SET deleted_at = NOW() WHERE id = #{id} AND deleted_at IS NULL")
    int deleteById(String id);
}