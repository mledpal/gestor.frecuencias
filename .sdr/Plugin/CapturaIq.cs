using SDRSharp.Radio;

namespace Radioescucha;

/// <summary>Pasa al medidor la señal tal como llega del receptor.</summary>
public sealed unsafe class CapturaIq(Medidor medidor) : IIQProcessor
{
    public bool Enabled { get; set; } = true;

    public double SampleRate { get; set; }

    public void Process(Complex* buffer, int length)
    {
        if (SampleRate > 0)
        {
            medidor.Capturar(new ReadOnlySpan<float>(buffer, length * 2), SampleRate, DateTimeOffset.UtcNow);
        }
    }
}
