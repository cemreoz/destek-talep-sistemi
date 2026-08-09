namespace WebApplication1.Models
{
    public class TicketMessage
    {
        public int Id { get; set; }

        public int TicketId { get; set; }
        public SupportTicket? Ticket { get; set; }

        public string SenderId { get; set; } = string.Empty;
        public ApplicationUser? Sender { get; set; }

        public string Message { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}