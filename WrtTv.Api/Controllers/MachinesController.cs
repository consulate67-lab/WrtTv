using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WrtTv.Api.Data;
using WrtTv.Api.DTOs;
using WrtTv.Api.Models;

namespace WrtTv.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MachinesController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<MachinesController> _logger;

    public MachinesController(AppDbContext context, ILogger<MachinesController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<MachineDefinitionDto>>> GetAll([FromQuery] int? companyId = null)
    {
        var query = _context.MachineDefinitions
            .Include(m => m.Company)
            .AsQueryable();

        if (companyId.HasValue)
            query = query.Where(m => m.CompanyId == companyId.Value);

        var machines = await query
            .Where(m => m.IsActive)
            .Select(m => new MachineDefinitionDto
            {
                Id = m.Id,
                Code = m.Code,
                Name = m.Name,
                Description = m.Description,
                ErpMachineCode = m.ErpMachineCode,
                IsActive = m.IsActive,
                CompanyId = m.CompanyId,
                CompanyName = m.Company != null ? m.Company.Name : string.Empty,
                CreatedAt = m.CreatedAt
            })
            .ToListAsync();

        return Ok(machines);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<MachineDefinitionDto>> GetById(int id)
    {
        var machine = await _context.MachineDefinitions
            .Include(m => m.Company)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (machine == null)
            return NotFound();

        return Ok(new MachineDefinitionDto
        {
            Id = machine.Id,
            Code = machine.Code,
            Name = machine.Name,
            Description = machine.Description,
            ErpMachineCode = machine.ErpMachineCode,
            IsActive = machine.IsActive,
            CompanyId = machine.CompanyId,
            CompanyName = machine.Company?.Name ?? string.Empty,
            CreatedAt = machine.CreatedAt
        });
    }

    [HttpPost]
    public async Task<ActionResult<MachineDefinitionDto>> Create([FromBody] CreateMachineDefinitionDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var companyExists = await _context.Companies.AnyAsync(c => c.Id == dto.CompanyId && c.IsActive);
        if (!companyExists)
            return BadRequest("Geçersiz Firma");

        var codeExists = await _context.MachineDefinitions
            .AnyAsync(m => m.CompanyId == dto.CompanyId && m.Code == dto.Code);
        if (codeExists)
            return BadRequest("Bu kod zaten bu firma için tanımlı");

        var machine = new MachineDefinition
        {
            Code = dto.Code,
            Name = dto.Name,
            Description = dto.Description,
            ErpMachineCode = dto.ErpMachineCode,
            CompanyId = dto.CompanyId,
            IsActive = true,
            CreatedAt = DateTime.Now
        };

        _context.MachineDefinitions.Add(machine);
        await _context.SaveChangesAsync();

        var company = await _context.Companies.FindAsync(dto.CompanyId);

        _logger.LogInformation("Makine tanımı oluşturuldu: {Code} - {Name}", machine.Code, machine.Name);

        return CreatedAtAction(nameof(GetById), new { id = machine.Id }, new MachineDefinitionDto
        {
            Id = machine.Id,
            Code = machine.Code,
            Name = machine.Name,
            Description = machine.Description,
            ErpMachineCode = machine.ErpMachineCode,
            IsActive = machine.IsActive,
            CompanyId = machine.CompanyId,
            CompanyName = company?.Name ?? string.Empty,
            CreatedAt = machine.CreatedAt
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<MachineDefinitionDto>> Update(int id, [FromBody] CreateMachineDefinitionDto dto)
    {
        var machine = await _context.MachineDefinitions
            .Include(m => m.Company)
            .FirstOrDefaultAsync(m => m.Id == id);

        if (machine == null)
            return NotFound();

        var codeExists = await _context.MachineDefinitions
            .AnyAsync(m => m.CompanyId == dto.CompanyId && m.Code == dto.Code && m.Id != id);
        if (codeExists)
            return BadRequest("Bu kod zaten bu firma için tanımlı");

        machine.Code = dto.Code;
        machine.Name = dto.Name;
        machine.Description = dto.Description;
        machine.ErpMachineCode = dto.ErpMachineCode;
        machine.CompanyId = dto.CompanyId;
        machine.UpdatedAt = DateTime.Now;

        await _context.SaveChangesAsync();

        return Ok(new MachineDefinitionDto
        {
            Id = machine.Id,
            Code = machine.Code,
            Name = machine.Name,
            Description = machine.Description,
            ErpMachineCode = machine.ErpMachineCode,
            IsActive = machine.IsActive,
            CompanyId = machine.CompanyId,
            CompanyName = machine.Company?.Name ?? string.Empty,
            CreatedAt = machine.CreatedAt
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var machine = await _context.MachineDefinitions.FindAsync(id);
        if (machine == null)
            return NotFound();

        machine.IsActive = false;
        machine.UpdatedAt = DateTime.Now;
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
