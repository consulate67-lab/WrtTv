using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WrtTv.Api.Data;
using WrtTv.Api.DTOs;
using WrtTv.Api.Models;

namespace WrtTv.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PersonnelController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<PersonnelController> _logger;

    public PersonnelController(AppDbContext context, ILogger<PersonnelController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<PersonnelDefinitionDto>>> GetAll([FromQuery] int? companyId = null)
    {
        var query = _context.PersonnelDefinitions
            .Include(p => p.Company)
            .AsQueryable();

        if (companyId.HasValue)
            query = query.Where(p => p.CompanyId == companyId.Value);

        var personnel = await query
            .Where(p => p.IsActive)
            .Select(p => new PersonnelDefinitionDto
            {
                Id = p.Id,
                Code = p.Code,
                Name = p.Name,
                Department = p.Department,
                ErpPersonnelCode = p.ErpPersonnelCode,
                IsActive = p.IsActive,
                CompanyId = p.CompanyId,
                CompanyName = p.Company != null ? p.Company.Name : string.Empty,
                CreatedAt = p.CreatedAt
            })
            .ToListAsync();

        return Ok(personnel);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<PersonnelDefinitionDto>> GetById(int id)
    {
        var personnel = await _context.PersonnelDefinitions
            .Include(p => p.Company)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (personnel == null)
            return NotFound();

        return Ok(new PersonnelDefinitionDto
        {
            Id = personnel.Id,
            Code = personnel.Code,
            Name = personnel.Name,
            Department = personnel.Department,
            ErpPersonnelCode = personnel.ErpPersonnelCode,
            IsActive = personnel.IsActive,
            CompanyId = personnel.CompanyId,
            CompanyName = personnel.Company?.Name ?? string.Empty,
            CreatedAt = personnel.CreatedAt
        });
    }

    [HttpPost]
    public async Task<ActionResult<PersonnelDefinitionDto>> Create([FromBody] CreatePersonnelDefinitionDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var companyExists = await _context.Companies.AnyAsync(c => c.Id == dto.CompanyId && c.IsActive);
        if (!companyExists)
            return BadRequest("Geçersiz Firma");

        var codeExists = await _context.PersonnelDefinitions
            .AnyAsync(p => p.CompanyId == dto.CompanyId && p.Code == dto.Code);
        if (codeExists)
            return BadRequest("Bu kod zaten bu firma için tanımlı");

        var personnel = new PersonnelDefinition
        {
            Code = dto.Code,
            Name = dto.Name,
            Department = dto.Department,
            ErpPersonnelCode = dto.ErpPersonnelCode,
            CompanyId = dto.CompanyId,
            IsActive = true,
            CreatedAt = DateTime.Now
        };

        _context.PersonnelDefinitions.Add(personnel);
        await _context.SaveChangesAsync();

        var company = await _context.Companies.FindAsync(dto.CompanyId);

        _logger.LogInformation("Personel tanımı oluşturuldu: {Code} - {Name}", personnel.Code, personnel.Name);

        return CreatedAtAction(nameof(GetById), new { id = personnel.Id }, new PersonnelDefinitionDto
        {
            Id = personnel.Id,
            Code = personnel.Code,
            Name = personnel.Name,
            Department = personnel.Department,
            ErpPersonnelCode = personnel.ErpPersonnelCode,
            IsActive = personnel.IsActive,
            CompanyId = personnel.CompanyId,
            CompanyName = company?.Name ?? string.Empty,
            CreatedAt = personnel.CreatedAt
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<PersonnelDefinitionDto>> Update(int id, [FromBody] CreatePersonnelDefinitionDto dto)
    {
        var personnel = await _context.PersonnelDefinitions
            .Include(p => p.Company)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (personnel == null)
            return NotFound();

        var codeExists = await _context.PersonnelDefinitions
            .AnyAsync(p => p.CompanyId == dto.CompanyId && p.Code == dto.Code && p.Id != id);
        if (codeExists)
            return BadRequest("Bu kod zaten bu firma için tanımlı");

        personnel.Code = dto.Code;
        personnel.Name = dto.Name;
        personnel.Department = dto.Department;
        personnel.ErpPersonnelCode = dto.ErpPersonnelCode;
        personnel.CompanyId = dto.CompanyId;
        personnel.UpdatedAt = DateTime.Now;

        await _context.SaveChangesAsync();

        return Ok(new PersonnelDefinitionDto
        {
            Id = personnel.Id,
            Code = personnel.Code,
            Name = personnel.Name,
            Department = personnel.Department,
            ErpPersonnelCode = personnel.ErpPersonnelCode,
            IsActive = personnel.IsActive,
            CompanyId = personnel.CompanyId,
            CompanyName = personnel.Company?.Name ?? string.Empty,
            CreatedAt = personnel.CreatedAt
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var personnel = await _context.PersonnelDefinitions.FindAsync(id);
        if (personnel == null)
            return NotFound();

        personnel.IsActive = false;
        personnel.UpdatedAt = DateTime.Now;
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
