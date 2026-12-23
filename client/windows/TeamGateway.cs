// Only the public certificate is fetched here. No HTTP request or credential
// is sent before the server identity has been checked.
using System;
using System.Net;
using System.Net.Sockets;
using System.Net.Security;
using System.Security.Authentication;
using System.Security.Cryptography;
using System.Security.Cryptography.X509Certificates;
using System.Text.RegularExpressions;

public static class TeamGateway {
    public static string ReadCertificate(string address, string pin) {
        if (!Regex.IsMatch(address, @"\Ahttps://[0-9.]+:[0-9]{1,5}/mcp/team\z") ||
            !Regex.IsMatch(pin, @"\A[0-9a-f]{64}\z")) throw new ArgumentException();
        Uri url = new Uri(address);
        IPAddress ip = IPAddress.Parse(url.Host);
        byte[] octets = ip.GetAddressBytes();
        bool lan = octets.Length == 4 && (octets[0] == 10 ||
            (octets[0] == 172 && octets[1] >= 16 && octets[1] <= 31) ||
            (octets[0] == 192 && octets[1] == 168));
        if (!lan || url.Port <= 0 || address != "https://" + ip + ":" + url.Port + "/mcp/team")
            throw new ArgumentException();
        using (var tcp = new TcpClient()) {
            tcp.SendTimeout = tcp.ReceiveTimeout = 7000;
            if (!tcp.ConnectAsync(ip, url.Port).Wait(7000)) throw new TimeoutException();
            using (var stream = new SslStream(tcp.GetStream(), false,
                delegate (object sender, X509Certificate certificate, X509Chain chain, SslPolicyErrors errors) {
                    if (certificate == null || (errors & ~SslPolicyErrors.RemoteCertificateChainErrors) != 0)
                        return false;
                    using (var leaf = new X509Certificate2(certificate))
                    using (var sha = SHA256.Create()) {
                        var now = DateTime.UtcNow;
                        if (now < leaf.NotBefore.ToUniversalTime() || now > leaf.NotAfter.ToUniversalTime())
                            return false;
                        if (chain == null) return false;
                        foreach (var status in chain.ChainStatus) {
                            if ((status.Status & ~X509ChainStatusFlags.UntrustedRoot) != 0) return false;
                        }
                        var hash = BitConverter.ToString(sha.ComputeHash(leaf.RawData)).Replace("-", "").ToLowerInvariant();
                        return hash == pin;
                    }
                })) {
                stream.AuthenticateAsClient(url.Host, null, SslProtocols.None, false);
                if (!stream.IsEncrypted || !stream.IsAuthenticated || stream.RemoteCertificate == null)
                    throw new AuthenticationException();
                return Convert.ToBase64String(stream.RemoteCertificate.GetRawCertData());
            }
        }
    }
}
