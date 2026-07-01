using Microsoft.EntityFrameworkCore;
using WrtTv.Api.Models;

namespace WrtTv.Api.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<Company> Companies { get; set; }
    public DbSet<ErpConnection> ErpConnections { get; set; }
    public DbSet<ProcessDefinition> ProcessDefinitions { get; set; }
    public DbSet<MachineDefinition> MachineDefinitions { get; set; }
    public DbSet<PersonnelDefinition> PersonnelDefinitions { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<Company>()
            .HasOne(c => c.DefaultErpConnection)
            .WithMany()
            .HasForeignKey(c => c.DefaultErpConnectionId)
            .OnDelete(DeleteBehavior.SetNull);

        modelBuilder.Entity<ProcessDefinition>()
            .HasIndex(p => new { p.CompanyId, p.Code })
            .IsUnique();

        modelBuilder.Entity<MachineDefinition>()
            .HasIndex(m => new { m.CompanyId, m.Code })
            .IsUnique();

        modelBuilder.Entity<PersonnelDefinition>()
            .HasIndex(p => new { p.CompanyId, p.Code })
            .IsUnique();

        modelBuilder.Entity<ErpConnection>()
            .HasIndex(e => e.Name)
            .IsUnique();
    }
}
