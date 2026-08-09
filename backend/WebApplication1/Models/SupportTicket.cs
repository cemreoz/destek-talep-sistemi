
namespace WebApplication1.Models
{
    public class SupportTicket
    {
        public int Id { get; set; }

        public string UserId { get; set; } = string.Empty;
        public ApplicationUser? User { get; set; }

        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;   // Teknik Sorun, Hesap İşlemleri, Ödeme, Öneri, Diğer
        public string Priority { get; set; } = string.Empty;   // Düşük, Orta, Yüksek
        public string Status { get; set; } = "Açık";            // Açık, İşlemde, Çözüldü, Kapatıldı

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        public List<TicketMessage> Messages { get; set; } = new();
    }
}