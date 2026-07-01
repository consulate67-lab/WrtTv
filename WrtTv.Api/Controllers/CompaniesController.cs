using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WrtTv.Api.Data;
using WrtTv.Api.DTOs;
using WrtTv.Api.Models;

namespace WrtTv.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CompaniesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<CompaniesController> _logger;

    public CompaniesController(AppDbContext context, ILogger<CompaniesController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<CompanyDto>>> GetAll()
    {
        var companies = await _context.Companies
            .Include(c => c.DefaultErpConnection)
            .Where(c => c.IsActive)
            .Select(c => new CompanyDto
            {
                Id = c.Id,
                Name = c.Name,
                Address = c.Address,
                Phone = c.Phone,
                Email = c.Email,
                RentalDurationMinutes = c.RentalDurationMinutes,
                DefaultErpConnectionId = c.DefaultErpConnectionId,
                DefaultErpConnectionName = c.DefaultErpConnection != null ? c.DefaultErpConnection.Name : null,
                IsActive = c.IsActive,
                CreatedAt = c.CreatedAt
            })
            .ToListAsync();

        return Ok(companies);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<CompanyDto>> GetById(int id)
    {
        var company = await _context.Companies
            .Include(c => c.DefaultErpConnection)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (company == null)
            return NotFound();

        return Ok(new CompanyDto
        {
            Id = company.Id,
            Name = company.Name,
            Address = company.Address,
            Phone = company.Phone,
            Email = company.Email,
            RentalDurationMinutes = company.RentalDurationMinutes,
            DefaultErpConnectionId = company.DefaultErpConnectionId,
            DefaultErpConnectionName = company.DefaultErpConnection?.Name,
            IsActive = company.IsActive,
            CreatedAt = company.CreatedAt
        });
    }

    [HttpPost]
    public async Task<ActionResult<CompanyDto>> Create([FromBody] CreateCompanyDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        if (dto.DefaultErpConnectionId.HasValue)
        {
            var connExists = await _context.ErpConnections.AnyAsync(e => e.Id == dto.DefaultErpConnectionId);
            if (!connExists)
                return BadRequest("Geçersiz ERP Bağlantısı");
        }

        var company = new Company
        {
            Name = dto.Name,
            Address = dto.Address,
            Phone = dto.Phone,
            Email = dto.Email,
            RentalDurationMinutes = dto.RentalDurationMinutes,
            DefaultErpConnectionId = dto.DefaultErpConnectionId,
            IsActive = true,
            CreatedAt = DateTime.Now
        };

        _context.Companies.Add(company);
        await _context.SaveChangesAsync();

        _logger.LogInformation("Firma oluşturuldu: {Name}", company.Name);

        return CreatedAtAction(nameof(GetById), new { id = company.Id }, new CompanyDto
        {
            Id = company.Id,
            Name = company.Name,
            Address = company.Address,
            Phone = company.Phone,
            Email = company.Email,
            RentalDurationMinutes = company.RentalDurationMinutes,
            DefaultErpConnectionId = company.DefaultErpConnectionId,
            IsActive = company.IsActive,
            CreatedAt = company.CreatedAt
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<CompanyDto>> Update(int id, [FromBody] UpdateCompanyDto dto)
    {
        var company = await _context.Companies.FindAsync(id);
        if (company == null)
            return NotFound();

        company.Name = dto.Name;
        company.Address = dto.Address;
        company.Phone = dto.Phone;
        company.Email = dto.Email;
        company.RentalDurationMinutes = dto.RentalDurationMinutes;
        company.DefaultErpConnectionId = dto.DefaultErpConnectionId;
        company.IsActive = dto.IsActive;
        company.UpdatedAt = DateTime.Now;

        await _context.SaveChangesAsync();

        return Ok(new CompanyDto
        {
            Id = company.Id,
            Name = company.Name,
            Address = company.Address,
            Phone = company.Phone,
            Email = company.Email,
            RentalDurationMinutes = company.RentalDurationMinutes,
            DefaultErpConnectionId = company.DefaultErpConnectionId,
            IsActive = company.IsActive,
            CreatedAt = company.CreatedAt
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var company = await _context.Companies.FindAsync(id);
        if (company == null)
            return NotFound();

        company.IsActive = false;
        company.UpdatedAt = DateTime.Now;
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
