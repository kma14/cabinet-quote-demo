namespace backend.Domain;

public class Room
{
    public int Width { get; set; } // mm
    public int Depth { get; set; } // mm
}

public class Run
{
    public string Wall { get; set; } = string.Empty; // "north", "south", "east", "west"
    public int Length { get; set; } // mm
}

public class Cabinet
{
    public string Type { get; set; } = string.Empty; // "base", "sink"
    public int Width { get; set; } // mm
}

public class Style
{
    public string Finish { get; set; } = string.Empty;
    public string Benchtop { get; set; } = string.Empty;
}

public class KitchenConfig
{
    public Room Room { get; set; } = new();
    public Run Run { get; set; } = new();
    public List<Cabinet> Cabinets { get; set; } = new();
    public Style Style { get; set; } = new();
}
