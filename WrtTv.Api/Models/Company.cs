using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace WrtTv.Api.Models;

public class Company
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Address { get; set; } = string.Empty;

    [MaxLength(20)]
    public string Phone { get; set; } = string.Empty;

    [MaxLength(100)]
    public string Email { get; set; } = string.Empty;

    public int RentalDurationMinutes { get; set; } = 60;

    public DateTime CreatedAt { get; set; } = DateTime.Now;
    public DateTime? UpdatedAt { get; set; }
    public bool IsActive { get; set; } = true;

    public int? DefaultErpConnectionId { get; set; }
    [ForeignKey(nameof(DefaultErpConnectionId))]
    public ErpConnection? DefaultErpConnection { get; set; }

    public ICollection<ProcessDefinition> Processes { get; set; } = new List<ProcessDefinition>();
    public ICollection<MachineDefinition> Machines { get; set; } = new List<MachineDefinition>();
    public ICollection<PersonnelDefinition> Personnel { get; set; } = new List<PersonnelDefinition>();
}
