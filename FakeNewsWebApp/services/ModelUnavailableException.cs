namespace FakeNewsWebApp.Services;

public class ModelUnavailableException : Exception
{
    public string Code { get; } = "MODEL_UNAVAILABLE";

    public ModelUnavailableException(Exception innerException)
        : base("Model is starting or temporarily unavailable. Please try again shortly.", innerException)
    {
    }

    public ModelUnavailableException(string message, bool isStarting = false)
        : base(message)
    {
        Code = isStarting ? "MODEL_STARTING" : "MODEL_UNAVAILABLE";
    }
}
