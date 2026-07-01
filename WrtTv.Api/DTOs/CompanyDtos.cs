using System.ComponentModel.DataAnnotations;
using WrtTv.Api.Models;

namespace WrtTv.Api.DTOs;

public class CompanyDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public int RentalDurationMinutes { get; set; }
    public int? DefaultErpConnectionId { get; set; }
    public string? DefaultErpConnectionName { get; set; }
    public bool IsActive { get; set; }
    public DateTime CreatedAt { get; set; }
}

public class CreateCompanyDto
{
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(20)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Email { get; set; } = string.Empty;

    [Range(1, 1440)]
    public int RentalDurationMinutes { get; set; } = 60;

    public int? DefaultErpConnectionId { get; set; }
}

public class UpdateCompanyDto
{
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(20)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Email { get; set; } = string.Empty;

    [Range(1, 1440)]
    public int RentalDurationMinutes { get; set; } = 60;

    public int? DefaultErpConnectionId { get; set; }
    public bool IsActive { get; set; } = true;
}

public class ErpConnectionDto
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Server { get; set; } = string.Empty;
    public string Database { get; set; } = string.Empty;
    public AuthenticationType AuthType { get; set; }
    public DateTime? LastTestedAt { get; set; }
    public bool? LastTestSuccess { get; set; }
}

public class CreateErpConnectionDto
{
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    public string Server { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Database { get; set; } = string.Empty;

    public AuthenticationType AuthType { get; set; } = AuthenticationType.Windows;

    [MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [MaxLength(200)]
    public string Password { get; set; } = string.Empty;
}

public class TestConnectionResult
{
    public bool Success { get; set; }
    public string Message { get; set; } = string.Empty;
}
