using System.Data.SqlClient;
using WrtTv.Api.DTOs;
using WrtTv.Api.Models;

namespace WrtTv.Api.Services;

public interface IErpService
{
    Task<TestConnectionResult> TestConnectionAsync(ErpConnection connection);
    Task<List<Dictionary<string, object>>> ExecuteQueryAsync(ErpConnection connection, string query);
}

public class ErpService : IErpService
{
    public async Task<TestConnectionResult> TestConnectionAsync(ErpConnection connection)
    {
        try
        {
            var connectionString = BuildConnectionString(connection);
            using var conn = new SqlConnection(connectionString);
            await conn.OpenAsync();
            return new TestConnectionResult { Success = true, Message = "Bağlantı başarılı!" };
        }
        catch (Exception ex)
        {
            return new TestConnectionResult { Success = false, Message = $"Bağlantı hatası: {ex.Message}" };
        }
    }

    public async Task<List<Dictionary<string, object>>> ExecuteQueryAsync(ErpConnection connection, string query)
    {
        var results = new List<Dictionary<string, object>>();
        var connectionString = BuildConnectionString(connection);

        using var conn = new SqlConnection(connectionString);
        await conn.OpenAsync();

        using var cmd = new SqlCommand(query, conn);
        using var reader = await cmd.ExecuteReaderAsync();

        while (await reader.ReadAsync())
        {
            var row = new Dictionary<string, object>();
            for (int i = 0; i < reader.FieldCount; i++)
            {
                row[reader.GetName(i)] = reader.IsDBNull(i) ? null! : reader.GetValue(i);
            }
            results.Add(row);
        }

        return results;
    }

    private string BuildConnectionString(ErpConnection connection)
    {
        var builder = new SqlConnectionStringBuilder
        {
            DataSource = connection.Server,
            InitialCatalog = connection.Database,
            TrustServerCertificate = true,
            ConnectTimeout = 30
        };

        if (connection.AuthType == AuthenticationType.SqlServer)
        {
            builder.UserID = connection.Username;
            builder.Password = connection.Password;
            builder.IntegratedSecurity = false;
        }
        else
        {
            builder.IntegratedSecurity = true;
        }

        return builder.ConnectionString;
    }
}
