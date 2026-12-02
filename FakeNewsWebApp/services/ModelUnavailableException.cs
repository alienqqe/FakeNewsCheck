namespace FakeNewsWebApp.Services;

public class ModelUnavailableException : Exception
{
    public ModelUnavailableException(Exception innerException)
        : base("Model is starting or temporarily unavailable. Please try again shortly.", innerException)
    {
    }
}
