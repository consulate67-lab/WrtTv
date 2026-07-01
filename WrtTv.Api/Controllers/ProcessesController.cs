using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WrtTv.Api.Data;
using WrtTv.Api.DTOs;
using WrtTv.Api.Models;

namespace WrtTv.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProcessesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<ProcessesController> _logger;

    public ProcessesController(AppDbContext context, ILogger<ProcessesController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProcessDefinitionDto>>> GetAll([FromQuery] int? companyId = null)
    {
        var query = _context.ProcessDefinitions
            .Include(p => p.Company)
            .AsQueryable();

        if (companyId.HasValue)
            query = query.Where(p => p.CompanyId == companyId.Value);

        var processes = await query
            .Where(p => p.IsActive)
            .Select(p => new ProcessDefinitionDto
            {
                Id = p.Id,
                Code = p.Code,
                Name = p.Name,
                Description = p.Description,
                ErpProcessCode = p.ErpProcessCode,
                IsActive = p.IsActive,
                CompanyId = p.CompanyId,
                CompanyName = p.Company != null ? p.Company.Name : string.Empty,
                CreatedAt = p.CreatedAt
            })
            .ToListAsync();

        return Ok(processes);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ProcessDefinitionDto>> GetById(int id)
    {
        var process = await _context.ProcessDefinitions
            .Include(p => p.Company)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (process == null)
            return NotFound();

        return Ok(new ProcessDefinitionDto
        {
            Id = process.Id,
            Code = process.Code,
            Name = process.Name,
            Description = process.Description,
            ErpProcessCode = process.ErpProcessCode,
            IsActive = process.IsActive,
            CompanyId = process.CompanyId,
            CompanyName = process.Company?.Name ?? string.Empty,
            CreatedAt = process.CreatedAt
        });
    }

    [HttpPost]
    public async Task<ActionResult<ProcessDefinitionDto>> Create([FromBody] CreateProcessDefinitionDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var companyExists = await _context.Companies.AnyAsync(c => c.Id == dto.CompanyId && c.IsActive);
        if (!companyExists)
            return BadRequest("Geçersiz Firma");

        var codeExists = await _context.ProcessDefinitions
            .AnyAsync(p => p.CompanyId == dto.CompanyId && p.Code == dto.Code);
        if (codeExists)
            return BadRequest("Bu kod zaten bu firma için tanımlı");

        var process = new ProcessDefinition
        {
            Code = dto.Code,
            Name = dto.Name,
            Description = dto.Description,
            ErpProcessCode = dto.ErpProcessCode,
            CompanyId = dto.CompanyId,
            IsActive = true,
            CreatedAt = DateTime.Now
        };

        _context.ProcessDefinitions.Add(process);
        await _context.SaveChangesAsync();

        var company = await _context.Companies.FindAsync(dto.CompanyId);

        _logger.LogInformation("Proses tanımı oluşturuldu: {Code} - {Name}", process.Code, process.Name);

        return CreatedAtAction(nameof(GetById), new { id = process.Id }, new ProcessDefinitionDto
        {
            Id = process.Id,
            Code = process.Code,
            Name = process.Name,
            Description = process.Description,
            ErpProcessCode = process.ErpProcessCode,
            IsActive = process.IsActive,
            CompanyId = process.CompanyId,
            CompanyName = company?.Name ?? string.Empty,
            CreatedAt = process.CreatedAt
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ProcessDefinitionDto>> Update(int id, [FromBody] CreateProcessDefinitionDto dto)
    {
        var process = await _context.ProcessDefinitions
            .Include(p => p.Company)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (process == null)
            return NotFound();

        var codeExists = await _context.ProcessDefinitions
            .AnyAsync(p => p.CompanyId == dto.CompanyId && p.Code == dto.Code && p.Id != id);
        if (codeExists)
            return BadRequest("Bu kod zaten bu firma için tanımlı");

        process.Code = dto.Code;
        process.Name = dto.Name;
        process.Description = dto.Description;
        process.ErpProcessCode = dto.ErpProcessCode;
        process.CompanyId = dto.CompanyId;
        process.UpdatedAt = DateTime.Now;

        await _context.SaveChangesAsync();

        return Ok(new ProcessDefinitionDto
        {
            Id = process.Id,
            Code = process.Code,
            Name = process.Name,
            Description = process.Description,
            ErpProcessCode = process.ErpProcessCode,
            IsActive = process.IsActive,
            CompanyId = process.CompanyId,
            CompanyName = process.Company?.Name ?? string.Empty,
            CreatedAt = process.CreatedAt
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var process = await _context.ProcessDefinitions.FindAsync(id);
        if (process == null)
            return NotFound();

        process.IsActive = false;
        process.UpdatedAt = DateTime.Now;
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
