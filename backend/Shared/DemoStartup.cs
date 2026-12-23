using Microsoft.Data.SqlClient;
using System.Security.Cryptography;

namespace Shared;

public static class DemoStartup
{
    public static string CheckSqlServer(string connection)
    {
        var target = new SqlConnectionStringBuilder(connection);
        if (target.InitialCatalog != "SaaSErpDemoFresh" || target.AttachDBFilename.Length != 0)
            throw new InvalidOperationException("Demo requires Database=SaaSErpDemoFresh and no attached files. No database connection was opened.");
        return connection;
    }

    // Both development processes may start together. Publish a fully written key atomically.
    public static string LocalKey()
    {
        var folder = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData,
            Environment.SpecialFolderOption.Create);
        if (string.IsNullOrEmpty(folder)) throw new InvalidOperationException("Local application data directory unavailable.");
        var dir = Path.Combine(folder, "SaaSErpDemoFresh");
        Directory.CreateDirectory(dir);
        var path = Path.Combine(dir, "development.key");
        if (!File.Exists(path))
        {
            var temporary = Path.Combine(dir, Path.GetRandomFileName());
            try
            {
                using (var file = new FileStream(temporary, FileMode.CreateNew, FileAccess.Write, FileShare.None))
                {
                    if (!OperatingSystem.IsWindows())
                        File.SetUnixFileMode(temporary, UnixFileMode.UserRead | UnixFileMode.UserWrite);
                    file.Write(RandomNumberGenerator.GetBytes(48));
                }
                try { File.Move(temporary, path); }
                catch (IOException) when (File.Exists(path)) { }
            }
            finally { File.Delete(temporary); }
        }
        var key = File.ReadAllBytes(path);
        if (key.Length != 48) throw new InvalidOperationException("Invalid local demo signing key.");
        return Convert.ToBase64String(key);
    }
}
