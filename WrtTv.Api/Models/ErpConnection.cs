using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WrtTv.Api.Models;

public class ErpConnection
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(200)]
    public string Server { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string Database { get; set; } = string.Empty;

    [MaxLength(50)]
    public string Username { get; set; } = string.Empty;

    [MaxLength(200)]
    public string Password { get; set; } = string.Empty;

    public AuthenticationType AuthType { get; set; } = AuthenticationType.Windows;

    public DateTime CreatedAt { get; set; } = DateTime.Now;
    public DateTime? LastTestedAt { get; set; }
    public bool? LastTestSuccess { get; set; }

    public ICollection<Company> Companies { get; set; } = new List<Company>();
}

public enum AuthenticationType
{
    Windows = 0,
    SqlServer = 1
}
