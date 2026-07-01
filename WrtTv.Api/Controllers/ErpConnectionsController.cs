using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WrtTv.Api.Data;
using WrtTv.Api.DTOs;
using WrtTv.Api.Models;
using WrtTv.Api.Services;

namespace WrtTv.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ErpConnectionsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IErpService _erpService;
    private readonly ILogger<ErpConnectionsController> _logger;

    public ErpConnectionsController(AppDbContext context, IErpService erpService, ILogger<ErpConnectionsController> logger)
    {
        _context = context;
        _erpService = erpService;
        _logger = logger;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ErpConnectionDto>>> GetAll()
    {
        var connections = await _context.ErpConnections
            .Select(e => new ErpConnectionDto
            {
                Id = e.Id,
                Name = e.Name,
                Server = e.Server,
                Database = e.Database,
                AuthType = e.AuthType,
                LastTestedAt = e.LastTestedAt,
                LastTestSuccess = e.LastTestSuccess
            })
            .ToListAsync();

        return Ok(connections);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ErpConnectionDto>> GetById(int id)
    {
        var connection = await _context.ErpConnections.FindAsync(id);
        if (connection == null)
            return NotFound();

        return Ok(new ErpConnectionDto
        {
            Id = connection.Id,
            Name = connection.Name,
            Server = connection.Server,
            Database = connection.Database,
            AuthType = connection.AuthType,
            LastTestedAt = connection.LastTestedAt,
            LastTestSuccess = connection.LastTestSuccess
        });
    }

    [HttpPost]
    public async Task<ActionResult<ErpConnectionDto>> Create([FromBody] CreateErpConnectionDto dto)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var connection = new ErpConnection
        {
            Name = dto.Name,
            Server = dto.Server,
            Database = dto.Database,
            AuthType = dto.AuthType,
            Username = dto.Username,
            Password = dto.Password,
            CreatedAt = DateTime.Now
        };

        _context.ErpConnections.Add(connection);
        await _context.SaveChangesAsync();

        _logger.LogInformation("ERP Bağlantısı oluşturuldu: {Name}", connection.Name);

        return CreatedAtAction(nameof(GetById), new { id = connection.Id }, new ErpConnectionDto
        {
            Id = connection.Id,
            Name = connection.Name,
            Server = connection.Server,
            Database = connection.Database,
            AuthType = connection.AuthType,
            LastTestedAt = connection.LastTestedAt,
            LastTestSuccess = connection.LastTestSuccess
        });
    }

    [HttpPut("{id}")]
    public async Task<ActionResult<ErpConnectionDto>> Update(int id, [FromBody] CreateErpConnectionDto dto)
    {
        var connection = await _context.ErpConnections.FindAsync(id);
        if (connection == null)
            return NotFound();

        connection.Name = dto.Name;
        connection.Server = dto.Server;
        connection.Database = dto.Database;
        connection.AuthType = dto.AuthType;
        connection.Username = dto.Username;
        connection.Password = dto.Password;

        await _context.SaveChangesAsync();

        return Ok(new ErpConnectionDto
        {
            Id = connection.Id,
            Name = connection.Name,
            Server = connection.Server,
            Database = connection.Database,
            AuthType = connection.AuthType,
            LastTestedAt = connection.LastTestedAt,
            LastTestSuccess = connection.LastTestSuccess
        });
    }

    [HttpPost("{id}/test")]
    public async Task<ActionResult<TestConnectionResult>> TestConnection(int id)
    {
        var connection = await _context.ErpConnections.FindAsync(id);
        if (connection == null)
            return NotFound();

        var result = await _erpService.TestConnectionAsync(connection);

        connection.LastTestedAt = DateTime.Now;
        connection.LastTestSuccess = result.Success;
        await _context.SaveChangesAsync();

        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var connection = await _context.ErpConnections
            .Include(c => c.Companies)
            .FirstOrDefaultAsync(c => c.Id == id);

        if (connection == null)
            return NotFound();

        if (connection.Companies.Any())
            return BadRequest("Bu bağlantıya bağlı firmalar var. Önce firmaları silin veya bağlantıyı değiştirin.");

        _context.ErpConnections.Remove(connection);
        await _context.SaveChangesAsync();

        return NoContent();
    }
}
